<template>
  <div class="confirm-overlay" @click="handleOutsideClick">
    <div class="holder2" @click.stop>
      <h3 style="padding:15px; color: white" class="text-center">Create New Password</h3>
      <div style="width:100%; padding-left:15px; padding-right:15px">
        <input
          class="add_input"
          v-model="password"
          type="password"
          placeholder="Enter your password..."
        />
      </div>
      <div style="width:100%; padding-left:15px; padding-right:15px">
        <input
          class="add_input"
          v-model="confirmPassword"
          type="password"
          placeholder="Confirm your password..."
        />
      </div>
      <div v-if="errorMessage">
        <p style="color: white">{{ errorMessage }}</p>
      </div>
      <div>
        <button @click="updatePassword" type="submit" class="btn primary">Submit</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  props: {
    email: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      password: '',
      confirmPassword: '',
      errorMessage: '',
    };
  },
  methods: {
    handleOutsideClick() {
      this.$emit("close");
    },
    async updatePassword() {
      h
      if (this.password !== this.confirmPassword) {
        alert('Passwords do not match!');
        return;
      }

     
      try {
        const response = await fetch('http://localhost:5000/recovery', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            password: this.password,
            email: this.email, 
          }),
        });

        const data = await response.json();

        if (response.ok) {
         this.handleOutsideClick()
        } else {
          alert(data.Message || 'An error occurred while updating the password.');
          handleOutsideClick()
        }
      } catch (error) {
        console.error('Error:', error);
        alert('Something went wrong with the request.');
      }
    },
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
  background: linear-gradient(rgba(0, 0, 0, 0.3), rgba(0, 0, 0, 0.3)); 
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  font-family: "Poppins", sans-serif;
  font-weight: 400;
  font-style: normal;
}

.holder2 {
  display: flex;
  align-items: center;
  min-width: 350px;
  height: auto;
  padding: 15px;
  background: linear-gradient(117.58deg, rgba(215, 237, 237, 0.16) -47.79%, rgba(204, 235, 235, 0) 100%) ;
  backdrop-filter: blur(10px); 
  -webkit-backdrop-filter: blur(10px) ; 
  justify-content: center;
  flex-direction: column;
  gap: 10px;
  border-radius: 24px;
}

.primary {
  background-color: #0fb348;
  border: none;
  padding: 10px;
  width: 150px;
  border-radius: 25px;
  font-weight: 700;
  color: black;
}

.add_input {
  width: 100%;
  border-radius: 15px;
  background-color: #181818;
  margin-bottom: 10px;
  padding-left: 15px;
  color: white;
}

.add_input::placeholder {
  color: white;
}
</style>
