<template>
  <div class="confirm-overlay" @click="handleOutsideClick">
    <div class="holder2" @click.stop>
      <h3 style="padding:15px; color: white" class="text-center">Add New Friend</h3>
      <div style="width:100%; padding-left:15px; padding-right:15px">
        <input
          class="add_input"
          v-model="username"
          type="text"
          placeholder="Type the username..."
        />
      </div>
      <div style="width:100%; padding-left:15px; padding-right:15px">
        <input
          class="add_input"
          v-model="email"
          type="text"
          placeholder="Type user's Email..."
        />
      </div>
      <div v-if="errorMessage">
        <p style="color: white">{{ errorMessage }}</p>
      </div>
      <div>
        <button @click="addfriend" type="submit" class="btn primary">Add Friend</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    visibility: {
      type: Boolean,
      required: true,
    },
  },
  data() {
    return {
      username: '',
      email: '',
      errorMessage: '',
    };
  },
  methods: {
    handleOutsideClick() {
      this.$emit("close");
    },
    async addfriend() {
      try {
        const userid = localStorage.getItem("userid");
        const token = localStorage.getItem('token');
        const response = await fetch("http://localhost:5000/addfriend", {
          method: "POST",
          headers: {
            'Authorization': `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            username: this.username,
            email: this.email,
            userid: userid,
          }),
        });

        if (!response.ok) {
          if (response.status === 404) {
            this.errorMessage = "User Does Not Exist !!";
          } else {
            throw new Error("Something went wrong");
          }
        } else {
          const data = await response.json();
          console.log(data);
          this.errorMessage = ""; // Clear the error message on success
          this.$emit("close"); // Close the overlay on success
          this.$emit("refresh-friends");
        }
      } catch (error) {
        console.error(error);
        this.errorMessage = "An unexpected error occurred.";
      }
    },
  },
};
</script>
<style >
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
  .holder2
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
  .primary
{
    background-color: #0fb348;
    border: none;
    padding: 10px;
    width: 150px;
    border-radius: 25px;
    font-weight: 700;
    color : black
}
.add_input
{
    width : 100%;
    border-radius: 15px;
    background-color: #181818;
    margin-bottom: 10px;
    padding-left:15px ;
    color: white;
}
.add_input::placeholder
{
    
    color: white;
}
</style>