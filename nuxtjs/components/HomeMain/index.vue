<template>
  <div class="chat-container">
    <div class="balise">
      
      <div v-show="visibility">
        <HomeMainAddFriend 
          :visibility="visibility" 
          @refresh-friends="refreshFriendsData" 
          @close="visibility = false">
        </HomeMainAddFriend>
      </div>
      <div v-show="visibility2">
        <HomeMainChangeSettings 
          :friend="friend"
          @close="visibility2 = false"
        ></HomeMainChangeSettings>
      </div>
      <div v-show="visibility3">
        <HomeMainSelfSettings
        @close="visibility3 = false"
        ></HomeMainSelfSettings>
      </div>
      <div class="WrapperOfContent">
        <div style="color:white ; font-size : 22px">Chats</div>
        <div>
          <span @click="visibility = true" style="color:white; font-size:20px">
            <i class="fa-solid fa-address-book"></i>
          </span>
          <span @click="handleselfsetting" style="color:white; font-size:20px">
            <i class="fa-solid fa-bars"></i>
          </span>
        </div>
      </div>
      
<div class="search-wrapper">
    <!-- Input Field -->
    <div>
      <input 
        type="text" 
        class="search-input" 
        placeholder="Search for Friends and Have Fun" 
        aria-label="Search for Friends"
        v-model="SearchQuery"
        @input="searchFriend"
      >
    </div>

    <!-- Dropdown Menu -->
    <div class="dropdown-menu" role="menu" v-if="SearchQuery &&filteredFriends.length">
      <div
        class="dropdown-item"
        role="menuitem"
        v-for="friend in filteredFriends"
        :key="friend.id"
        @click="selectUser(friend)"

      >
        <strong>{{ friend.username }}</strong>
      </div>
    </div>
  </div>
      
      <!-- Users List Section -->
      <div class="users-container">
        <div 
          class="user-information"
          v-for="(friend, index) in friends_data"
          :key="index"
          @click="selectUser(friend)"
          @dblclick="handleDoubleClick"
        >
          <div class="user-avatar">
            <!-- Display the friend's profile image dynamically -->
            <img :src="`/assets/${friend.profile_image || 'user.png'}`" width="50" height="50" alt="User avatar">
          </div>
          <div class="user-name">
            <!-- Display the friend's username dynamically -->
            <div class="hidden-xs "><h4>{{ friend.username }}</h4></div>
            <div class="hidden-xs hidden-sm" style="color:gray">Hello {{ friend.username }} it's me, your friend</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { dataManager } from '@/utils/dataManager';

export default {
  name: 'HomeMain',
  data() {
    return {
      SearchQuery: "", 
      visibility: false,
      friends_data: [], 
      filteredFriends: [], 
      visibility2 : false ,
      visibility3 : false , 
      friend : {}
    };
  },
  methods: {
    
    async refreshFriendsData() {
      try {
        this.friends_data = await dataManager.getData();
        console.log(this.friends_data); 
        this.filteredFriends = this.friends_data; 
        this.$emit("refresh-table");
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    },
    
    searchFriend() {
      const query = this.SearchQuery.toLowerCase(); 
      this.filteredFriends = this.friends_data.filter((friend) =>
        friend.username.toLowerCase().includes(query)
      );
    },
    selectUser(friend) {
      console.log("Selected user ID:", friend.id);
      this.friend = friend
      this.$emit('user-selected', this.friend); 
      this.emptyValue()
    },
    emptyValue()
  {
    
      this.SearchQuery=""
  
  },
  handleDoubleClick()
  {
    this.visibility2 = !this.visibility2;
  },
  handleselfsetting()
  {
    this.visibility3 = !this.visibility3;
  }

  },

  async mounted() {
    await this.refreshFriendsData();
  },
};
</script>


<style >
.chat-container {
    height: 100vh;
    overflow: hidden;
}

.balise {
    display: flex;
    flex-direction: column;
    height: 100%;
    margin: 10px;
    padding: 5px;
}

.WrapperOfContent {
    display: flex;
    color: black;
    justify-content: space-between;
    padding: 10px 0;
    
}

span {
    padding: 7px;
}

.search-wrapper {
    padding-top: 15px ;
    position: relative;
}

.search-input {
    width: 100%;
    padding: 8px 15px;
    border: 1px solid #ddd;
    border-radius: 6px;
}

.users-container {
    
    overflow-y: auto;
    padding: 5px;
}

.user-information {
    display: flex;
    gap: 10px;
    padding: 30px;
    margin: 15px;
    align-items: center;
    transition: all 0.2s ease-in-out;
    height: 50px;
    cursor: pointer;
}
.user-information p,h4{
    cursor: pointer;
}
.user-information h4{
    color: white;
}
.user-information p{
    overflow: hidden; 
  text-overflow: ellipsis; 
  display: -webkit-box;
  -webkit-line-clamp: 1; 
  -webkit-box-orient: vertical;
}
.user-container:hover
{
background-color: #303030;
}
.user-information:hover {
    background-color: #303030;  
}


.user-information:hover {
    background-color: #303030;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.user-information:hover {
    background-color: #303030;
    transform: translateX(2px);
}
.user-avatar img {
    border-radius: 50%;
    object-fit: cover;
}

.user-name {
    font-weight: 500;
}
.users-container::-webkit-scrollbar {
    width: 6px;               
}

.users-container::-webkit-scrollbar-track {
    background: transparent;  
}

.users-container::-webkit-scrollbar-thumb {
    background-color: rgba(0, 0, 0, 0.2);    
    border-radius: 20px;                      
}
.user-name div h4
{
    margin-top: 5px;
    margin-bottom: 5px;
}
#btn {
   
    height: 35px;
    width: 35px;
    padding: 0px;
    font-size: 12px;
    background-color: rgba(211, 199, 199, 0.356);
    border-color: rgba(211, 199, 199, 0.356);
    background-color: red;
    color: white;
}

.dropdown-menu {
    position: absolute;
    top: 100%;
    left: 0;
    width: 100%;
    background-color: white;
    border: 1px solid #ddd;
    border-radius: 4px;
    box-shadow: 0px 8px 16px rgba(0,0,0,0.2);
    max-height: 200px; 
    overflow-y: auto;
    z-index: 1000;
    box-sizing: border-box; 
    display: flex;
    flex-direction: column;
  }
  .dropdown-item {
    padding: 10px;
    cursor: pointer;
  }
</style>