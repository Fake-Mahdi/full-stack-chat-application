<template>
    <div class="container">
        <div class="row">
            <div class="col-xs-12">
                <div class="flex">
                    <div class="content">
                        <div class="text-center">
                            <h1 style="color : white">Sign-Up</h1>
                        </div>
                        <form @submit.prevent="register">
                            <div class="form-group">
                                <label for="username">Username:</label>
                                <input
                                    v-model="username"
                                    type="text"
                                    class="form-control"
                                    placeholder="Enter your username"
                                    name="username"
                                    
                                />
                            </div>

                            <div class="form-group">
                                <label for="email">Email:</label>
                                <input
                                    v-model="email"
                                    type="text"
                                    class="form-control"
                                    placeholder="Enter your email"
                                    name="email"
                                    
                                />
                            </div>

                            <div class="form-group">
                                <label for="city">City:</label>
                                <input
                                    v-model="city"
                                    type="text"
                                    class="form-control"
                                    placeholder="Enter your city"
                                    name="city"
                                    
                                />
                            </div>

                            <div class="form-group">
                                <label for="password">Password:</label>
                                <input
                                    v-model="password"
                                    type="password"
                                    class="form-control"
                                    placeholder="Enter your password"
                                    name="password"
                                    
                                />
                            </div>

                            <!-- New Date of Birth input -->
                            <div class="form-group">
                                <label for="dateOfBirth">Date of Birth:</label>
                                <input
                                    v-model="DateOfBirth"
                                    type="date"
                                    class="form-control"
                                    name="dateOfBirth"
                                    
                                />
                            </div>

                            <!-- Profile Image Upload -->
                            <div class="form-group">
                                <label for="profileImage">Profile Image:</label>
                                <input
                                    type="file"
                                    class="form-control"
                                    id="profileImage"
                                    accept="image/*"
                                    @change="handleImage"
                                />
                            </div>

                            <div class="text-center"><button type="submit" @click="logValues(); sign()" class="btn primary">Sign-up</button></div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
<script>
export default {
    name : 'MainLogin',
    data()
    {
        return{
            username: '',
            email:'',
            city:'',
            password:'',
            DateOfBirth:'',
            ImagePath:''
        };
    },
    methods: {
        check(e)
        {
            e.preventDefault();
            this.$router.push('/login');
        },
        async sign()
        {
            try {
                const response = await fetch('http://localhost:5000/register',{
                method:'POST',
                headers:{
                    'Content-Type': 'application/json',
                },
                body : JSON.stringify({username :this.username , email : this.email , city : this.city , password : this.password , DateOfBirth : this.DateOfBirth , ImagePath : this.ImagePath}),
            });
            
            if (!response.ok) 
            {
            throw new Error('Network response was not ok');
            }
            const data = await response.json();
            this.$router.push("/")
            console.log(data);
            } catch (error) {
                console.log(error)
            }
        },
        logValues() {
            
            console.log('Username:', this.username);
            console.log('Email:', this.email);
            console.log('City:', this.city);
            console.log('Password:', this.password);
            console.log('Date of Birth:', this.DateOfBirth);
            console.log('Image Path:', this.ImagePath);
        },
        handleImage(event)
        {
            const file = event.target.files[0];
            if(file)
            {
                this.ImagePath = file.name
            }
        }
    }
}
</script>

<style>
.flex
{
    display: flex;
    width: 100%;
    min-height: 100vh;
    background-color:#181818 ;
    align-items: center;
    justify-content: center;
}
.content {
  max-width: 550px;
  width: 100%; 
  background-color: #181818;
  padding: 10px;
}
.form-control
{
background-color: #000;
    background-color: #141414;
    border: 1px solid #fff;
    height: 40px;
    margin-bottom: 10px;

}
.content label
{
    color: white;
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
.primary:hover
{
    background-color:#0fb348 ;
    color : black
}
</style>