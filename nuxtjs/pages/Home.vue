<template>
    <div class="container-fluid">
        <div class="row">
            <div class="col-lg-4 col-md-4 col-sm-4 col-xs-4">
                <!-- This is the First side were we will have to dislay username client and etc -->
                <div style="width: 100%; height: 100vh; background-color: #181818; border-right:1px solid white">
                    <HomeMain @user-selected="setSelectedUser" @refresh-table="refreshFriendsData" />
                </div>
            </div>
            <div class="col-lg-8 col-md-8 col-sm-8 col-xs-8">
                <div style="width: 100%; height: 100vh; background-color: white;">
                    <MessageSection v-if="friends_data.length > 0" :friendsData="friends_data" :selectedUser="selectedUser" ref="messageSection" />
                </div>
            </div>
        </div>
    </div>
</template>
<script>
import { dataManager } from '@/utils/dataManager';

export default {
    name: 'home',
    data() {
        return {
            friends_data: [],
            selectedUser: null,
        };
    },
    methods: {
        // Method to refresh friends data
        async refreshFriendsData() {
            try {
                this.friends_data = await dataManager.getData(); 
                console.log("Mahdi check this here => ", this.friends_data); 
            } catch (error) {
                console.error("Error fetching data:", error);
            }
        },
        setSelectedUser(friend) {
            this.selectedUser = friend;
            console.log("Mahdi This is friend : ",friend)
            console.log("Mahdi This is selectedUser : ",this.selectedUser)
            const values = this.friends_data.find(f => f.id === friend.id);
            console.log("Mahdi This The Values => : ", JSON.parse(JSON.stringify(this.friends_data)));
            console.log("Selected user from data: ", values);
            this.$nextTick(() => {
        if (this.$refs.messageSection && this.selectedUser) {
            this.$refs.messageSection.filterMessages();
        }
    });
        }
    },
    mounted() {
        
        this.refreshFriendsData();
    },
};
</script>
<style>
.container-fluid
{
    border-radius: 1px solid #0fb348;
}
.col-lg-4{
padding : 0px;
margin  : 0px;
}
.col-lg-8{
padding : 0px;
margin  : 0px;;
}
</style>