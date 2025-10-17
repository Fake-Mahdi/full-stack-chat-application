<template>
    <div class="Messages_container">
        <!-- This is the header Section so we can be clear -->
        <div style="border-bottom:1px solid #F5F5F5" class="header">
            <div class="Header_flex">
                <div class="user-avatar">
                    <img :src="profileImage" width="50" height="50" alt="User avatar">
                </div>
                <div>
                    <div>{{ selectedUser?.username }}</div>
                    <div style="color : gray" v-if="!status">offline</div>
                    <div v-else style="color:gray">online</div>
                </div>
            </div>
            <div style="color:white;font-size:17px; cursor:pointer">
                <i class="fa-solid fa-phone"></i>
            </div>
        </div>

        <!-- This is the Message Section -->
         <div class="Message_Section2">
        <div class="user-information2" v-for="(msg, index) in filteredMessages" :key="index">
            <div class="user-avatar">
                <img 
                    :src="getUserImage(msg)" 
                    width="50" 
                    height="50" 
                    alt="User avatar"
                />
            </div>
            <div class="user-name">
    <!-- Display text message -->
    <div v-if="msg.file_type === 'text'" style="color:white">
        {{ msg.content }}
    </div>
    
    <!-- Display audio message -->
    <div v-else-if="msg.file_type === 'audio'" style="color:black">
        <audio controls :src="msg.content" type="audio/webm" v-if="msg.content"></audio>
    </div>

    <!-- Display image message -->
    <div v-else-if="msg.file_type === 'image'" class="image-message">
        <img :src="msg.content" alt="Image" class="sent-image" />
    </div>
</div>
        </div>
    </div>

        <!-- Message Input Section -->
        <div style="border-top:1px solid white" class="flex_inputs">
            <div>
                <div>
                    <input type="file" ref="fileInput" style="display: none" @change="handleFileUpload" />
                    <i style="font-size:18px;color:white; cursor:pointer" class="fa-solid fa-plus" @click="openFileInput"></i>
                </div>
            </div>
            <div class="input-container">
                <textarea class="message-input" v-model="messageText" placeholder="Type a message" rows="1" cols="2"></textarea>
            </div>
            <div @mousedown="startRecording" @mouseup="stopRecording">
                <i style="font-size:18px;color:white; cursor:pointer" class="fa-solid fa-microphone"></i>
            </div>
            <div @click="sendMessage">
                <i style="font-size:18px;color:white; cursor:pointer" class="fa-solid fa-paper-plane"></i>
            </div>
        </div>
    </div>
</template>

<script>
import { io } from "socket.io-client";
import { encryptMessage, decryptMessage } from '~/utils/cryptoUtilis';
export default {
    name: 'MessageSection',
    props: {
        friendsData: {
            type: Array,
            required: true,  
        },
        selectedUser: {
            type: Object, 
            required: false,
            default: () => ({}), 
        }
    },
    data() {
        return {
            socket: null,
            messageText: '',
            messages: [],
            filteredMessages: [],
            databasemessages: [],
            mediaRecorder: null, 
            audioChunks: [],
            status : false,
            publickey : localStorage.getItem("publickey"),
            privatekey : localStorage.getItem("privatekey"),
            imageData : null
        };
    },
    computed: {
        profileImage() {
            return this.selectedUser?.profile_image
                ? `/assets/${this.selectedUser.profile_image}`
                : '/assets/user.png'; 
        }
    },
    methods: {
        async checkthevalue() {
            console.log("Mahdi This is the child component check this =>", this.selectedUser.profile_image);
        },
        checkconnectionsocket() {
            const token = localStorage.getItem('token');
            this.socket = io('http://localhost:5000', {
                auth: { token },  
                maxHttpBufferSize: 1e8
            });

            this.socket.on("new_message", async (message) => {
                console.log("Received message:", message);
                
                const decryptedMessage = await this.decryptMessage(message, this.privatekey);
                this.messages.push(decryptedMessage);
                this.filterMessages();
                this.NotificationSound();
            });
        },
       async sendMessage() {
    if (this.messageText.trim()) {
        const textMessage = {
            content: this.messageText,
            receiver_id: this.selectedUser?.id || 0,
            sender_id: localStorage.getItem("userid"),
            sender_image: localStorage.getItem("userimage"),
            public_key : this.publickey,
            file_type: "text"  // Text message
        };

        try {
            
            const encryptedMessage = await encryptMessage(textMessage.content, this.publickey);
            console.log('Encrypted Message:', encryptedMessage);


            textMessage.content = encryptedMessage;
            this.socket.emit("send_message", textMessage);
            this.messages.push(textMessage);
            this.messageText = "";  

            this.filterMessages();
            this.sendNotificationSound();
            console.log(this.privatekey);
            console.log(this.publickey);
            
            const decryptedMessage = await decryptMessage(encryptedMessage, this.privatekey);
            console.log('Decrypted Message:', decryptedMessage);
        } catch (error) {
            console.error("Error:", error);
        }

        
    }
},
 sendImage()
        {
            const textMessage = {
            content: this.imageData,
            receiver_id: this.selectedUser?.id || 0,
            sender_id: localStorage.getItem("userid"),
            sender_image: localStorage.getItem("userimage"),
            public_key : this.publickey,
            file_type: "image"  
        };

        this.socket.emit("send_message", textMessage);
        },
        getUserImage(msg) {
            if (msg.sender_id === Number(localStorage.getItem('userid'))) {
                return `/assets/${localStorage.getItem('userimage') || 'user.png'}`;
            }
            return `/assets/${this.selectedUser?.profile_image || 'user.png'}`;
        },
        filterMessages() {
            const theSender = Number(localStorage.getItem("userid"));
            const theReceiver = Number(this.selectedUser?.id || 0);

            this.filteredMessages = this.databasemessages.filter(msg =>
                (Number(msg.sender_id) === theSender && Number(msg.receiver_id) === theReceiver) ||  
                (Number(msg.sender_id) === theReceiver && Number(msg.receiver_id) === theSender)      
            );

            this.getmessages();
        },
        async getmessages() {
            try {
                const token = localStorage.getItem("token");
                const theSender = Number(localStorage.getItem("userid"));
                const theReceiver = Number(this.selectedUser?.id || 0);

                const response = await fetch("http://localhost:5000/getmessages", { 
                    method: "POST",
                    headers: {
                        'Authorization': `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        senderid: theSender,
                        receiverid: theReceiver,
                    }),
                });

                if (!response.ok) {
                    throw new Error(`HTTP error! Status: ${response.status}`);
                }

                const data = await response.json(); 
                this.databasemessages = data;
                //console.log("Messages received:", data); 
                this.filterMessages();

            } catch (error) {
                console.error("Error fetching messages:", error); 
            }
        },
        openFileInput() {
        this.$refs.fileInput.click(); // Triggers the hidden file input
    },
    handleFileUpload(event) {
        const file = event.target.files[0]; // Get the selected file
        if (file) {
            const reader = new FileReader()
            reader.readAsDataURL(file);
            reader.onload = () => {
          this.imageData = reader.result; 
          this.sendImage();
          console.log(this.imageData)
        };
        }
    },
        NotificationSound() {  
            console.log("🔊 Trying to play notification sound...");
            const audio = new Audio('/assets/notification.mp3'); 
            audio.play()
                .then(() => console.log("✅ Audio played successfully"))
                .catch(error => console.error("❌ Audio playback failed:", error));
        },
        sendNotificationSound() {  
            console.log("🔊 Trying to play notification sound...");
            const audio = new Audio('/assets/sound.mp3'); 
            audio.play()
                .then(() => console.log("✅ Audio played successfully"))
                .catch(error => console.error("❌ Audio playback failed:", error));
        },
        startRecording() {
    // Ensure microphone permission is granted before enumerating devices
    navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => {
            // Check if any audio input device is available
            return navigator.mediaDevices.enumerateDevices();
        })
        .then((devices) => {
            const microphones = devices.filter(device => device.kind === 'audioinput');
            if (microphones.length === 0) {
                console.error("No microphone detected!");
                return;
            }

            // Stop existing recording if it's running
            if (this.mediaRecorder && this.mediaRecorder.state === 'recording') {
                this.mediaRecorder.stop();
                this.stream.getTracks().forEach(track => track.stop());
            }

            // Get microphone stream
            return navigator.mediaDevices.getUserMedia({ audio: true });
        })
        .then((stream) => {
            this.stream = stream; // Store stream reference
            this.mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            this.audioChunks = [];

            // Store audio data in chunks
            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.audioChunks.push(event.data);
                }
            };

            // Handle recording stop event
            this.mediaRecorder.onstop = () => {
                console.log("Recording stopped.");
            };

            // Start recording
            this.mediaRecorder.start();
            console.log("🎤 Recording started...");
        })
        .catch((error) => {
            console.error("Error accessing microphone:", error);
        });
},

        stopRecording() {
        if (!this.mediaRecorder) return;

        this.mediaRecorder.stop();
        console.log("🛑 Recording stopped...");

    // When the recording stops, convert the audio chunks to a Blob
        this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/webm' });

        // Convert the audio Blob to a URL for playback
        const audioUrl = URL.createObjectURL(audioBlob);

        // Optionally, you can now send the audioBlob to your server
        this.blobToBase64(audioBlob).then(base64Audio => {
            const message = {
                content: base64Audio,  // Send Base64-encoded audio
                receiver_id: this.selectedUser?.id || 0,
                sender_id: localStorage.getItem("userid"),
                sender_image: localStorage.getItem("userimage"),
                file_type: "audio"  // Audio message
            };

            // Send audio message
            this.socket.emit("send_message", message);
            this.messages.push(message);  // Store the Base64 string for playback

            this.audioChunks = [];  // Reset for the next recording
            this.filterMessages();
            this.sendNotificationSound();
        });
    };

            // Stop the audio tracks after recording
            const tracks = this.mediaRecorder.stream.getTracks();
            tracks.forEach(track => track.stop());

            // Clear the mediaRecorder object
            this.mediaRecorder = null;
},

            blobToBase64(blob) {
            return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);  // Base64 result
            reader.onerror = reject;
            reader.readAsDataURL(blob);  // Convert Blob to Base64
            });
},

    async checkifonline()
    {
        const receiver_id = this.selectedUser?.id
        this.socket.emit('check_user_online', receiver_id, (isOnline) => {
            if (isOnline) {
            console.log(`User ${receiver_id} is online.`);
            this.status = isOnline
            console.log(this.status)
            } 
            else {
                console.log(`User ${receiver_id} is offline.`);
                this.status = isOnline
                console.log(this.status)
                }
            });
    },   

    },
    mounted() {
        this.checkconnectionsocket();
        document.addEventListener("click", () => {
            const silentAudio = new Audio();
            silentAudio.play().catch(() => {}); 
        }, { once: true });
    },
    watch: {
        selectedUser: {
            handler() {
                this.filterMessages();
                this.checkifonline();
               
            },
            deep: true,
        },
        
    }
};
</script>


<style >
.Messages_container {
    height: 100vh;
    overflow: hidden;
}
.header
{
    display: flex;
    min-width: 100%;
    height: 75px;
    background-color: #181818;
    align-items: center;
    justify-content: space-between;
    padding-left: 15px;
    padding-right: 25px;
    cursor: pointer;
}
.Header_flex
{
    display: flex;
    align-items: center;
    padding: 25px;
    gap: 15px;
}
.user-information2 {
    display: flex;
    gap: 10px;
    padding: 0px;
    margin: 5px;
    align-items: center;
    transition: all 0.2s ease-in-out;
    height: auto;
    cursor: pointer;
}
.Header_flex div{
   font-size: 15px;
   font-weight: 700;
   color: white;
}
.Message_Section2
{
    overflow-y: auto;
    padding: 5px;
    height: 78%;
    display: flex;
    flex-direction: column; 
    gap: 10px;
    background-color: #181818;
}
.Message_Section2::-webkit-scrollbar {
    width: 6px;               
}

.Message_Section2::-webkit-scrollbar-track {
    background: transparent;  
}

.Message_Section2::-webkit-scrollbar-thumb {
    background-color: rgba(0, 0, 0, 0.2);    
    border-radius: 20px;                      
}
.flex_inputs
{
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: auto;
    background-color: #181818;
    padding-left: 10px;
    padding-right: 10px;
    gap: 10px;
}
.input-container {
    width: 85%;  
    height: auto;
    padding: 10px;
}

.message-input {
    width: 100%;  
    padding: 8px;
    border: none;
    border-radius: 4px;
    height: auto;
}
.image-message {
    display: flex;
    justify-content: flex-start;
    margin-bottom: 10px;
}

/* Style for the image itself */
.sent-image {
    max-width: 75%;
    border-radius: 10px;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}
/* Style for image message */
.image-message {
    display: flex;
    justify-content: flex-start;
    margin-bottom: 10px;
}

/* Style for the image itself */
.sent-image {
    max-width: 40%;
    border-radius: 10px;
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

</style>