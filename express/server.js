const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const nodemailer = require('nodemailer');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const http = require('http');
const crypto = require("crypto");
const { Server } = require('socket.io');
const app = express();
const port = 5000;

require('dotenv').config();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true, limit: '5mb' }));
 // Mysql2 Packet For Database
const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});
 // This Socket IO Server
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
      origin: '*', 
      methods: ['GET', 'POST'],       
  },
  maxHttpBufferSize: 1e8
});
const jwtSecret = process.env.JWT_SECRET;
const generateToken = (userId , publicKey , privateKey) => {
  return jwt.sign({ userId , publicKey , privateKey } , jwtSecret, { expiresIn: '1h' });  // Token expires in 1 hour
};
// Connect to the database
db.connect((err) => {
  if (err) {
      console.error('Error connecting to the database:', err);
      return;
  }
  console.log('Connected to the MySQL database');
});



function generateKeyPair() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" }, // Fix: Export as SPKI
    privateKeyEncoding: { type: "pkcs8", format: "pem" } // Fix: Use PKCS8 for private key
  });

  return { publicKey, privateKey };
}

function encryptMessage(plainText, publicKeyPem) {
  const buffer = Buffer.from(plainText, 'utf8');
  const encrypted = crypto.publicEncrypt(
      {
          key: publicKeyPem,
          padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
          oaepHash: 'sha256',
      },
      buffer
  );
  return encrypted.toString('base64'); // Convert to Base64 for transfer
}

function decryptMessage(encryptedText, privateKeyPem) {
  const buffer = Buffer.from(encryptedText, 'base64');
  const decrypted = crypto.privateDecrypt(
      {
          key: privateKeyPem,
          padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
          oaepHash: 'sha256',
      },
      buffer
  );
  return decrypted.toString('utf8');
}
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587, // Use 465 for SSL or 587 for STARTTLS
  secure: false, // Set to true if using port 465
  auth: {
      user: 'Mystirio.02@gmail.com',
      pass: 'tmztefariwffdwbk'
  },
  tls: {
      rejectUnauthorized: false 
  }
});

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();
const otpStore = {}; 
let userSocketMap = {};
const authenticateToken = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1]; // Token should be in Authorization header

  if (!token) {
      return res.status(401).json({ message: "Access denied" });
  }

  jwt.verify(token, jwtSecret, (err, decoded) => {
      if (err) {
          return res.status(403).json({ message: "Invalid token" });
      }
      req.userId = decoded.userId;  
      next();
  });
};

app.post("/register" , async (req , res) =>
{
  const {username , email , city ,password , DateOfBirth , ImagePath} = req.body;
  console.log(username , email , city ,password , DateOfBirth , ImagePath)
  const hashedPassword =  await bcrypt.hash(password, 10);
  thequery="INSERT INTO users (username , email , city , password , birthdate , profile_image) VALUES (?,?,?,?,?,?)";
  db.query(thequery,[username , email , city , hashedPassword , DateOfBirth , ImagePath] , (err , result) =>
  {
    if(err)
    {
      console.error(err)
      res.status(500).json({message : "Error registering user",err})
    }
    else
    {
      res.status(201).json({message : "all good Mahdi And User Has Been Saved in the Data Base Go Next Step"})
    }
  })
});
app.post('/login', async (req, res) => {
  const { username, password } = req.body;

  db.query('SELECT * FROM users WHERE username = ?', [username], (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: 'Error logging in' });
    }

    if (results.length === 0) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }

    const user = results[0];

    bcrypt.compare(password, user.password, (err, isMatch) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: 'Error logging in' });
      }

      if (!isMatch) {
        return res.status(401).json({ message: 'Invalid username or password' });
      }

      
      if (userSocketMap[user.id]) {
        console.log("Reusing existing key pair for user:", user.id);
        const { publicKey, privateKey } = userSocketMap[user.id]; 
        const token = generateToken(user.id, publicKey, privateKey);
        
        res.json({
          token,
          userid: user.id,
          userimage: user.profile_image,
          publicKey: publicKey,
          privateKey: privateKey,
        });
      } else {
        
        const { publicKey, privateKey } = generateKeyPair();
        const token = generateToken(user.id, publicKey, privateKey); // Generate token with new keys

        // Store the generated keys in userSocketMap
        userSocketMap[user.id] = { publicKey, privateKey };

        res.json({
          token,
          userid: user.id,
          userimage: user.profile_image,
          publicKey: publicKey,
          privateKey: privateKey,
        });
      }
    });
  });
});
app.post("/addfriend",authenticateToken, async (req, res) => {
  const { username, email, userid } = req.body;

  const checkQuery = "SELECT id FROM users WHERE username = ? AND email = ?";
  db.query(checkQuery, [username, email], (err, result) => {
    if (err) {
      res.status(500).json({ message: "Error Finding user", error: err });
      return;
    }
    
    if (result.length > 0) {
      const friendId = result[0].id; // Retrieve the friend's ID from the result
      const mainQuery = "INSERT INTO friends (user_id, friend_id) VALUES (?, ?)";
      
      db.query(mainQuery, [userid, friendId], (err, insertResult) => {
        if (err) {
          res.status(500).json({ message: "Error Adding Friend", error: err });
          return;
        }
        
        res.status(200).json({ message: "Friend added successfully", data: insertResult });
      });
    } else {
      res.status(404).json({ message: "User does not exist" });
    }
  });
});
app.post("/friends",authenticateToken, (req, res) => {
  const { userid } = req.body;  

  const query = `
    SELECT u.id, u.username, u.email, u.city, u.birthdate, u.profile_image, u.created_at
    FROM users u
    INNER JOIN friends f ON f.friend_id = u.id
    WHERE f.user_id = ?;
  `;
  

  db.query(query, [userid], (err, result) => {
    if (err) {
      return res.status(500).json({ message: "Database query failed", err });
    }

    console.table(result);  
    res.json(result); 
  });
});
app.post("/forgotpassword", (req, res) => {
  const { email } = req.body;

  const searchQuery = "SELECT * FROM users WHERE email = ?";
  db.query(searchQuery, [email], (err, result) => {
    if (err) {
      console.error("Database query error:", err);
      return res.status(500).json({ status: "False", message: "An error occurred while querying the database." });
    }

    if (result.length === 0) {
      
      return res.status(404).json({ status: "False", message: "No user found with the provided email." });
    }


    const username = result[0].username;
    const otp = generateOTP();

  
    otpStore[email] = otp;


    transporter.sendMail(
      {
        from: "mystirio.02@gmail.com",
        to: email,
        subject: "Your OTP Code",
        text: `Hello ${username}, your OTP code is: ${otp}`,
      },
      (err) => {
        if (err) {
          console.error("Error sending OTP email:", err);
          return res.status(500).json({ message: "Failed to send OTP email.", value: false });
        }


        res.status(200).json({ message: "OTP sent to your email.", otp: otp, value: true });
      }
    );
  });
});
app.post("/checkusername", async (req, res) => {
  const { username } = req.body;

  if (!username) {
    return res.status(400).json({ message: "Username is required" });
  }

  db.query("SELECT id FROM users WHERE username = ?", [username], (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: "Server error" });
    }

    if (results.length > 0) {
      return res.json({ exists: true });
    } else {
      return res.json({ exists: false });
    }
  });
});

app.put("/self", async (req, res) => {
  const { userid, username, email, password } = req.body;

  if (!userid || !username || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  // First, check if the username already exists
  db.query("SELECT id FROM users WHERE username = ? AND id != ?", [username, userid], (err, results) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ message: "Server error" });
    }

    if (results.length > 0) {
      // If username exists, return a flag to inform front-end
      return res.status(400).json({ message: "Username already taken" });
    }

    // Hash the password before updating the user record
    bcrypt.hash(password, 10, (err, hashedPassword) => {
      if (err) {
        console.error("Error hashing password:", err);
        return res.status(500).json({ message: "Server error while hashing password" });
      }

      // Proceed with updating the user's data, including the hashed password
      const updateQuery = "UPDATE users SET username = ?, email = ?, password = ? WHERE id = ?";
      db.query(updateQuery, [username, email, hashedPassword, userid], (err, result) => {
        if (err) {
          console.error("Error updating data:", err);
          return res.status(500).json({ message: "Error updating user info" });
        }

        return res.json({ message: "User information updated successfully" });
      });
    });
  });
});


app.put("/recovery", async (req, res) => {
  const { password, email } = req.body;  

  try {

    const checkUserQuery = "SELECT * FROM users WHERE email = ?";
    db.query(checkUserQuery, [email], async (err, results) => {
      if (err) {
        return res.status(500).json({
          Message: 'There was a problem checking the user.',
          error: err
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          Message: 'User not found. Please check the email address.'
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const updateQuery = "UPDATE users SET password = ? WHERE email = ?";
      db.query(updateQuery, [hashedPassword, email], (err, result) => {
        if (err) {
          return res.status(500).json({
            Message: 'Internet problem or something went down.',
            error: err
          });
        }

        if (result.affectedRows > 0) {
          return res.status(200).json({
            Message: 'Password updated successfully.'
          });
        } else {
          return res.status(500).json({
            Message: 'Something went wrong during the update process.'
          });
        }
      });
    });
  } catch (error) {
    return res.status(500).json({
      Message: 'An error occurred during the password recovery process.',
      error: error.message
    });
  }
});

app.post("/getmessages", authenticateToken, (req, res) => {
  const { senderid, receiverid } = req.body;

  if (!senderid || !receiverid) {
      return res.status(400).json({ error: "Sender ID and Receiver ID are required." });
  }

  const query = `
      SELECT * FROM messages
      WHERE (sender_id = ? AND receiver_id = ?)
      OR (sender_id = ? AND receiver_id = ?)
      ORDER BY sent_at ASC
  `;

  db.query(query, [senderid, receiverid, receiverid, senderid], (err, results) => {
      if (err) {
          console.error("Database error:", err);
          return res.status(500).json({ error: "Internal server error" });
      }
      res.json(results);
  });
});

io.use((socket, next) => {
  const token = socket.handshake.auth.token;  
  if (!token) return next(new Error('Authentication error'));

  jwt.verify(token, jwtSecret, (err, decoded) => {
    if (err) return next(new Error('Authentication error'));

    const userId = decoded.userId;  // Assuming JWT contains userId
    const privateKey = decoded.privateKey;  // Assuming privateKey is part of the JWT payload (or retrieved from elsewhere)
    const publicKey = decoded.publicKey;  // Assuming publicKey is part of the JWT payload (or retrieved from elsewhere)

    // Store the socketId, privateKey, and publicKey for the user
    userSocketMap[userId] = {
      socketId: socket.id,
      privateKey: privateKey,
      publicKey: publicKey
    };

    console.log(`User ${userId} connected with socket ID ${socket.id}`);
    socket.user = decoded;  // Attach user info to the socket object
    next();  // Proceed with the connection
  });
});


io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id} and - ${JSON.stringify(userSocketMap, null, 2)} `);
  

  socket.on('message', (data) => {
    console.log(`Message received: ${data}`);
});

socket.on('send_message', (message) => {
  const { content, receiver_id, sender_id, file_type } = message;
  let encrypted = content;

  if (file_type === "audio") {
      const sql = `
          INSERT INTO messages (sender_id, receiver_id, content, file_type) 
          VALUES (?, ?, ?, ?)
      `;
      db.query(sql, [sender_id, receiver_id, content, file_type], (err) => {
          if (err) {
              console.error("Error inserting audio message:", err);
              return;
          }
          console.log("Audio message saved to database.");
      });

      const receiverSocketId = userSocketMap[receiver_id];
      if (receiverSocketId) {
          io.to(receiverSocketId).emit('new_message', {
              sender_id,
              receiver_id,
              content, 
              file_type
          });
      }
      return;
  }

  if (file_type === "image") {
    console.log("Mahdi this is the message Here", message);
    const sql = `
        INSERT INTO messages (sender_id, receiver_id, content, file_type)
        VALUES (?, ?, ?, ?)
    `;
    db.query(sql, [sender_id, receiver_id, content, 'image'], (err) => {
        if (err) {
            console.error('Error saving image to database:', err);
            return;
        }
        console.log('Image saved to database');
    });

    // Emit the image path or base64 data back to the client
    const receiverSocketId = userSocketMap[receiver_id];
    if (receiverSocketId) {
        io.to(receiverSocketId).emit('new_message', {
            sender_id,
            receiver_id,
            content,  // Send the base64 data
            file_type: 'image'
        });
    }

    return;
  }

  const user = userSocketMap[sender_id];
  if (!user) {
      console.error("User does not exist:", sender_id);
      return;
  }

  const privateKey = user.privateKey;
  if (!privateKey) {
      console.error("Private key not found for sender:", sender_id);
      return;
  }

  const decrypted = decryptMessage(content, privateKey);
  console.log("Decrypted Message:", decrypted);

  const receiver = userSocketMap[receiver_id];
  if (!receiver) {
      console.error("User does not exist:", receiver_id);
      return;
  }

  const receiverKey = receiver.publicKey;
  if (!receiverKey) {
      console.error("Public key not found for receiver:", receiver_id);
      return;
  }

  encrypted = encryptMessage(decrypted, receiverKey);
  console.log("Encrypted Message:", encrypted);

  const sql = `
      INSERT INTO messages (sender_id, receiver_id, content, file_type) 
      VALUES (?, ?, ?, ?)
  `;
  db.query(sql, [sender_id, receiver_id, decrypted, file_type], (err) => {
      if (err) {
          console.error("Error inserting text message:", err);
          return;
      }
      console.log("Text message saved to database.");
  });

  // Emit the encrypted message
  const receiverSocketId = userSocketMap[receiver_id];
  if (receiverSocketId) {
      io.to(receiverSocketId).emit('new_message', {
          sender_id,
          receiver_id,
          content: encrypted, // Send encrypted message for text
          file_type
      });
  }
});  // Closing the socket.on function

socket.on('check_user_online', (receiver_id, callback) => {
  const isOnline = userSocketMap.hasOwnProperty(receiver_id);
  
  // Sending back the result using the callback function
  callback(isOnline);
  
  console.log(`Checking online status for user ${receiver_id}: ${isOnline ? 'Online' : 'Offline'}`);
});

socket.on('disconnect', () => {
  console.log(`User disconnected: ${socket.id}`);

  
});
});
server.listen(port, "0.0.0.0", () => {
  console.log(`Server is running at http://0.0.0.0:${port}`);
});
