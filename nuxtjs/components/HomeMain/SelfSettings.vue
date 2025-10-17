<template>
    <div class="confirm-overlay" @click="handleOutsideClick">
        <div class="holder3" @click.stop>
            <div>
                <img :src="`/assets/${image || 'user.png'}`" width="80px" height="80px" class="theimage" alt="" />
            </div>
            <div>
                <label>Username:</label>
                <input
                  v-model="username"
                  type="text"
                  class="form-control"
                  placeholder="Enter your username"
                  name="username"
                  required
                  @blur="check"
                />
                <div v-if="usernameExists"><p style="color: #0fb348">Change Name: User exists</p></div>
            </div>

            <div>
                <label>Email:</label>
                <input
                  v-model="email"
                  type="email"
                  class="form-control"
                  placeholder="Enter your email"
                  name="email"
                  required
                />
            </div>

            <div>
                <label>Password:</label>
                <input
                  v-model="password"
                  type="password"
                  class="form-control"
                  placeholder="Enter your password"
                  name="password"
                  required
                />
            </div>

            <div class="text-center">
                <button type="submit" class="btn primary" @click="getselfinfo">UPDATE</button>
            </div>
        </div>
    </div>
</template>

<script>
import Swal from 'sweetalert2';
export default {
  name: "SelfSettings",
  data() {
    return {
      userid: localStorage.getItem("userid"),
      token: localStorage.getItem("token"),
      image: localStorage.getItem("userimage"),
      email: "",
      password: "",
      username: "",
      usernameExists: false,
    };
  },
  methods: {
    async getselfinfo() {
      if (this.usernameExists) {
        console.log("Username already exists, update not allowed.");
        return;
      }

      try {
        const response = await fetch("http://localhost:5000/self", {
          method: "PUT", // Using PUT since it's an update
          headers: {
            'Authorization': `Bearer ${this.token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            userid: this.userid,
            username: this.username,
            email: this.email,
            password: this.password,
          }),
        });

        if (!response.ok) {
          Swal.fire({
            icon: "error",
            title: "OPS...",
            text: "Recheck Your information to Gmail !!",
            customClass:
            {
              container: 'my-swal-container',
              popup: 'my-swal-popup',
              confirmButton: 'my-swal-confirm-button2'
            }
          });
          this.email = "";
          this.username = "";
          this.password = "";
          throw new Error('Network response was not ok');

        }

        const data = await response.json();
        this.$emit("close");
        console.log(data);
      } catch (error) {
        console.error("Error updating user info:", error);
      }
    },
    async check() {
      if (!this.username) return;

      try {
        const response = await fetch("http://localhost:5000/checkusername", {
          method: "POST",
          headers: { 'Authorization': `Bearer ${this.token}`,
          "Content-Type": "application/json" 
          },
          body: JSON.stringify({ username: this.username }),
        });

        const data = await response.json();
        this.usernameExists = data.exists;
      } catch (error) {
        console.error("Error checking username:", error);
      }
    },
    handleOutsideClick() {
      this.$emit("close");
    }
  },
};
</script>


<style>
.confirm-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)); /* Semi-transparent background */
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 1000; /* Ensure it appears above other content */
    font-family: "Poppins", sans-serif;
    font-weight: 400;
    font-style: normal;
  }
  .holder3
  {
    display: flex;
    align-items: center;
    min-width: 350px;
    height: auto;
    padding: 15px;
    background-color: #181818;
    justify-content: center;
    flex-direction: column;
    gap: 10px;
    border-radius: 24px;
}

.my-swal-popup {
  background: linear-gradient(117.58deg, rgba(215, 237, 237, 0.16) -47.79%, rgba(204, 235, 235, 0) 100%) !important;
  backdrop-filter: blur(10px) !important; /* Adds a blur effect to the background */
  -webkit-backdrop-filter: blur(10px) !important; 
  color: white !important;            
  padding: 25px !important;           
  border-radius: 10px !important;     
  width: 450px !important;            
  max-width: 70vw !important;         
  font-size: 18px !important;         
}

.my-swal-input-label {
  color: white !important;           
  font-size: 16px !important;         
}

.my-swal-input {
  background-color: #333 !important; 
  color: white !important;           
  border: 1px solid #555 !important; 
  padding: 12px !important;          
  font-size: 16px !important;         
  border-radius: 8px !important;     
}
.my-swal-confirm-button
{
    background-color: #0fb348 !important;
    border: none !important;
    padding: 10px !important;
    width: 150px !important;
    border-radius: 25px !important;
    font-weight: 700 !important;
    color : black!important
}
.my-swal-confirm-button2
{
    background-color: rgba(236, 72, 72, 0.801) !important;
    border: none !important;
    padding: 10px !important;
    width: 150px !important;
    border-radius: 25px !important;
    font-weight: 700 !important;
    color : black!important
}
.my-swal-cancel-button
{
  border-radius: 25px;
}
</style>