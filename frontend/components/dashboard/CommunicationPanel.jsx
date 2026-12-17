import React, { useState } from 'react';
import { Box, Typography, TextField, Button, List, ListItem, ListItemText, Paper } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import MessageIcon from '@mui/icons-material/Message';

const CommunicationPanel = () => {
  const [message, setMessage] = useState('');
  const [conversations, setConversations] = useState([
    { id: 1, type: 'citizen', name: 'Jane Doe', messages: [{ sender: 'Jane Doe', text: 'The injured dog is near the old oak tree.' }] },
    { id: 2, type: 'team', name: 'Rescue Team Alpha', messages: [{ sender: 'You', text: 'Proceed with caution, animal might be scared.' }] },
  ]);
  const [activeConversation, setActiveConversation] = useState(conversations[0]);

  const handleSendMessage = () => {
    if (message.trim() === '' || !activeConversation) return;

    const newMessage = { sender: 'You', text: message };
    setConversations(conversations.map(conv => 
      conv.id === activeConversation.id 
        ? { ...conv, messages: [...conv.messages, newMessage] }
        : conv
    ));
    setMessage('');
  };

  return (
    <Box>
      <Typography variant="h5" component="h2" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
        5ï¸âƒ£ Communication Panel
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
        The NGO can communicate with:
      </Typography>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <Paper elevation={1} sx={{ p: 2, height: '400px', overflowY: 'auto' }}>
            <Typography variant="h6" gutterBottom>Conversations</Typography>
            <List>
              {conversations.map((conv) => (
                <ListItem 
                  key={conv.id} 
                  button 
                  selected={conv.id === activeConversation?.id}
                  onClick={() => setActiveConversation(conv)}
                  sx={{ borderRadius: 1, mb: 1 }}
                >
                  <ListItemText 
                    primary={conv.name}
                    secondary={conv.messages[conv.messages.length - 1]?.text || "No messages"}
                  />
                </ListItem>
              ))}
            </List>
          </Paper>
        </Grid>
        <Grid item xs={12} md={8}>
          <Paper elevation={1} sx={{ p: 2, display: 'flex', flexDirection: 'column', height: '400px' }}>
            <Typography variant="h6" gutterBottom>
              {activeConversation ? 'Chat with' : 'Select a conversation'}
            </Typography>
            <Box sx={{ flexGrow: 1, overflowY: 'auto', mb: 2 }}>
              {activeConversation?.messages.map((msg, index) => (
                <Box 
                  key={index} 
                  sx={{
                    display: 'flex',
                    justifyContent: msg.sender === 'You' ? 'flex-end' : 'flex-start',
                    mb: 1,
                  }}
                >
                  <Chip 
                    label={msg.text}
                    color={msg.sender === 'You' ? 'primary' : 'default'}
                    sx={{ maxWidth: '70%' }}
                  />
                </Box>
              ))}
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <TextField
                fullWidth
                variant="outlined"
                size="small"
                placeholder="Type your message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    handleSendMessage();
                  }
                }}
              />
              <Button 
                variant="contained" 
                color="primary" 
                onClick={handleSendMessage}
                sx={{ ml: 1, p: 1.5 }}
              >
                <SendIcon />
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      <Typography variant="body2" color="text.secondary" sx={{ mt: 2 }}>
        Clear communication reduces stress for both animals and rescuers.
      </Typography>
    </Box>
  );
};

export default CommunicationPanel;