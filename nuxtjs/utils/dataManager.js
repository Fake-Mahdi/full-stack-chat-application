let friendsData = []; 

export const dataManager = {
  async getData() {
    const userid = localStorage.getItem("userid");
    const token = localStorage.getItem('token');
    try {
      const response = await fetch("http://localhost:5000/friends", {
        method: "POST",
        headers: {
          'Authorization': `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userid }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch friends");
      }

      const data = await response.json();
      friendsData = data; 
      return friendsData; 
    } catch (error) {
      console.error(error);
      return [];
    }
  },

  // Getter to retrieve the current data
  getFriends() {
    return friendsData;
  },
};