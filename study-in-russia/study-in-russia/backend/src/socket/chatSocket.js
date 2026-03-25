module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log('Socket connected:', socket.id);

    // Student joins their own room
    socket.on('join_student', (userId) => {
      socket.join(`student_${userId}`);
      console.log(`Student ${userId} joined`);
    });

    // Admin joins admin room
    socket.on('join_admin', () => {
      socket.join('admin');
      console.log('Admin joined admin room');
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected:', socket.id);
    });
  });
};
