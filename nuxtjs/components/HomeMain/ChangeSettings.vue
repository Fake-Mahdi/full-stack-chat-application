<template>
  <div 
    class="confirm-overlay"
    @mousedown.self="closeOverlay"
  >
    <div 
      class="holder3"
      :style="{ 
        left: position.x + 'px', 
        top: position.y + 'px',
        position: 'absolute',
        cursor: isDragging ? 'grabbing' : 'grab'
      }"
      @mousedown="startDragging"
      @mousemove="onDrag"
      @mouseup="stopDragging"
      @mouseleave="stopDragging"
    >
      <div><img :src="`/assets/${friend.profile_image || 'user.png'}`" width="80px" height="80px" class="theimage" alt="" srcset=""></div>
      <div><h3>{{friend.username || "No Name Has Been Found "}}</h3></div>
      <div class="info-line"><span>About Me : </span><span>Hey I Used This Chat App</span></div>
      <div class="info-line"><span>Email : </span><span>{{friend.email || "No EMAIL HAS BEEN FOUND "}}</span></div>
    </div>
  </div>
</template>

<script>
export default {
    name: 'HomeMainChangeSettings',
    props: {
    friend: {  // Accept the friend object as a prop
      type: Object,
      required: true
    }
  },
  data() {
    return {
      isDragging: false,
      position: {
        x: window ? Math.max(0, (window.innerWidth - 350) / 2) : 0,  // Center horizontally
        y: window ? Math.max(0, (window.innerHeight - 300) / 2) : 0  // Center vertically
      },
      dragOffset: {
        x: 0,
        y: 0
      }
    }
  },
  methods: {
    startDragging(event) {
      this.isDragging = true
      this.dragOffset = {
        x: event.clientX - this.position.x,
        y: event.clientY - this.position.y
      }
      
      event.preventDefault()
    },
    onDrag(event) {
      if (this.isDragging) {
        
        const newX = event.clientX - this.dragOffset.x
        const newY = event.clientY - this.dragOffset.y
        
        
        const maxX = window.innerWidth - event.target.offsetWidth
        const maxY = window.innerHeight - event.target.offsetHeight

        
        this.position = {
          x: Math.min(Math.max(0, newX), maxX),
          y: Math.min(Math.max(0, newY), maxY)
        }
      }
    },
    stopDragging() {
      this.isDragging = false
    },
    closeOverlay() {
      this.$emit('close')
    }
  },
  mounted() {
    // Add global event listeners
    document.addEventListener('mousemove', this.onDrag)
    document.addEventListener('mouseup', this.stopDragging)
  },
  beforeDestroy() {
    // Clean up event listeners
    document.removeEventListener('mousemove', this.onDrag)
    document.removeEventListener('mouseup', this.stopDragging)
  },
  handleOutsideClick() {
      this.$emit("close");
    }
}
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

.holder3 {
  min-width: 350px;
  height: auto;
  padding: 15px;
  background-color: #181818;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 10px;
  border-radius: 24px;
  color: white;
  user-select: none; /* Prevent text selection while dragging */
}

.info-line {
  width: 100%;
  text-align: center;
}

.primary4 {
  background-color: #0fb348;
  padding: 10px;
  width: 150px;
  font-weight: 400;
  color: black;
  border: none;
}
.theimage
{
border-radius:50% ;
}
</style>