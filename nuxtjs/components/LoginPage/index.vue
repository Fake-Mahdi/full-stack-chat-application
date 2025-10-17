<template>
  <div class="container">
    <div v-if="visibility"><LoginPagePassRecovery :email="email" @close="visibility = false"></LoginPagePassRecovery></div>
    <div class="row">
      <div class="col-xs-12">
        <div class="content-wrapper">
          <div class="content">
            <div class="text-center"><h1 style="color:white">Login</h1></div>
            <form @submit.prevent="login">
              <div class="form-group">
                <label for="username">Username:</label>
                <input
                  v-model="username"
                  type="text"
                  class="form-control"
                  id="email"
                  placeholder="Enter your email"
                  name="text"
                  required
                />
              </div>

              <div class="form-group">
                <label for="password">Password:</label>
                <input
                  v-model="password"
                  type="password"
                  class="form-control"
                  id="password"
                  placeholder="Enter your password"
                  name="password"
                  required
                />
              </div>
              <div class="text-center"><p id="pass-text" @click ="askForEmail">I Have Forgot My Password !!</p></div>
              <div class="text-center"><button type="submit" @click ="check" class="btn primary">Login</button></div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import Swal from 'sweetalert2';

export default {
  name: 'login',
  data() {
    return {
      visibility : false,
      username: '',
      password: '',
      email: '',  
      returnValue : [],
    };
  },
  methods: {
    async check() {
      console.log(this.username);
      console.log(this.password);
    },
    async login() {
      try {
        const response = await fetch('http://localhost:5000/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ username: this.username, password: this.password }),
        });

        if (!response.ok) {
          Swal.fire({
            icon: "error",
            title: "OPS...",
            text: "User or Password Are Incorrect !!",
            customClass:
            {
              container: 'my-swal-container',
              popup: 'my-swal-popup',
              confirmButton: 'my-swal-confirm-button2'
            }
          });
          throw new Error('Network response was not ok');
          
        }

        const data = await response.json();
        console.log("this is the data check it here", data);
        console.log("this is the private key =>" , data.privateKey)
        console.log(`Mahdi This is the token ${data.token} and this is your id ${data.userid}`);
        localStorage.setItem('token', data.token);
        localStorage.setItem('userid', data.userid);
        localStorage.setItem('userimage', data.userimage);
        localStorage.setItem('privatekey', data.privateKey);
        localStorage.setItem('publickey', data.publicKey);
        console.log("Mahdi check Here =>", localStorage.getItem('token'));
        console.log("Mahdi check Here =>", localStorage.getItem('userid'));
        console.log("Mahdi check Here =>", localStorage.getItem('userimage'));
        console.log("Mahdi check Here this is the private key =>", localStorage.getItem('privatekey'));
        console.log("Mahdi check Here this is the public key =>", localStorage.getItem('publickey'));
        this.$router.push('/Home');
      } catch (error) {
        console.log(error);
      }
    },
    async sendEmailRequest() {
      try {
        const response = await fetch("http://localhost:5000/forgotpassword", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: this.email }),
        });

        const data = await response.json();

        if (data.status === "False") {
          this.message = `Failed to send OTP email. ${data.Message || ''}`;
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: "No Such User With Email Has Been Found",
            customClass:
            {
              container: 'my-swal-container',
              popup: 'my-swal-popup',
              confirmButton: 'my-swal-confirm-button2'
            }
          });
        }
        else if(data.status === 500)
        {
          console.log('there a Network Problem Try Later');
          Swal.fire({
            icon: "error",
            title: "Oops...",
            text: "Something went wrong!",
            customClass:
            {
              container: 'my-swal-container',
            }
          });
        }
         else {
          
          this.message = `OTP sent to ${this.email}'s email.`;
          localStorage.setItem('otp', data.otp);
          console.log("Mahdi check Here =>", localStorage.getItem('otp'));
          console.log(data);
          this.promptForOtp()
        }
      } catch (error) {
        console.error("Error:", error);
        this.message = "An error occurred while sending the OTP.";
      }
    },
    async askForEmail() {
      try {

        const { value: inputEmail } = await Swal.fire({
          title: "Enter your email",
          input: "email",
          inputLabel: "Your email address",
          inputPlaceholder: "Enter your email address",
          customClass: {
            container: 'my-swal-container', 
            popup: 'my-swal-popup',         
            inputLabel: 'my-swal-input-label', 
            input: 'my-swal-input',          
            confirmButton: 'my-swal-confirm-button'
    }
        });

        if (inputEmail) {
          this.email = inputEmail;  
          console.log("Entered email:", this.email);
          await this.sendEmailRequest()
        }
      } catch (error) {
        console.error("Error with SweetAlert:", error);
      }
    },
    async promptForOtp() {
      try {
        const { value: inputOtp } = await Swal.fire({
          title: 'Enter the OTP',
          input: 'text',
          inputLabel: 'The OTP sent to your email address',
          inputPlaceholder: 'Enter the OTP',
          inputAttributes: {
            maxlength: 6, 
            autocapitalize: 'off',
            autocorrect: 'off',
          },
          customClass: {
            container: 'my-swal-container',
            popup: 'my-swal-popup',
            inputLabel: 'my-swal-input-label',
            input: 'my-swal-input',
            confirmButton: 'my-swal-confirm-button',
            cancelButton: 'my-swal-cancel-button',
          },
          showCancelButton: true,
          confirmButtonText: 'Submit',
          cancelButtonText: 'Cancel',
          inputValidator: (value) => {
            if (!value) {
              return 'You need to enter the OTP!';
            } else if (value.length !== 6) {
              return 'OTP must be 6 characters long!';
            }
            return null;
          },
        });

        if (inputOtp) {
          console.log('Entered OTP:', inputOtp);

          const storedOtp = localStorage.getItem('otp');
          if (storedOtp && inputOtp === storedOtp) {
            console.log('OTP validated successfully.');
            Swal.fire({
              title: 'Success',
              text: 'OTP verified successfully!',
              icon: 'success',
              customClass: {
                container: 'my-swal-container',
                popup: 'my-swal-popup',
                confirmButton: 'my-swal-confirm-button',
              },
            });
            this.visibility = !this.visibility;
          } else {
            console.error('Invalid OTP entered.');
            Swal.fire({
              title: 'Error',
              text: 'The OTP you entered is incorrect. Please try again.',
              icon: 'error',
              customClass: {
                container: 'my-swal-container',
                popup: 'my-swal-popup',
                confirmButton: 'my-swal-confirm-button2',
              },
            });
          }
        }
      } catch (error) {
        console.error('Error with SweetAlert:', error);
      }
    },
  }
}
</script>

<style>

.content-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh; 
}

.content {
  max-width: 550px;
  width: 100%; 
}
#pass-text
{
color: white;
cursor: pointer;
}
#pass-text:hover
{
border-bottom: 1px solid #0fb348;
color: #0fb348;
padding: 5px;
transition: all 0.2s ease-in-out;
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