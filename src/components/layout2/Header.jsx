import { useEffect, useState, MouseEvent } from 'react';
import { Search, Bell, Settings } from 'lucide-react';
import MenuIcon from '@mui/icons-material/Menu';

// MUI Imports
import Box from '@mui/material/Box';
import Avatar from '@mui/material/Avatar';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import PersonAdd from '@mui/icons-material/PersonAdd';
import Settings from '@mui/icons-material/Settings';
import Logout from '@mui/icons-material/Logout';

// UI Components
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { Button } from '../ui/button';
import { useAuth } from '../../context/AuthContext';
import { UserProfilePanel } from './UserProfilePanel';
import { api, NotificationItem } from '../../services/api';
import { stream } from '../../services/stream';


export function Header({ onNavigate, onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth(); // ✅ Get logout function
  const [profilePanelOpen, setProfilePanelOpen] = useState(false);

  // --- MUI Menu State ---
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  const handleAvatarClick = (event: MouseEvent) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  // ✅ New Handler: Handles the Logout Logic
  const handleLogout = () => {
    handleMenuClose(); // Close the menu
    if (logout) {
        logout(); // Trigger the auth context logout
    }
  };

  const [notifications, setNotifications] = useState([]);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const loadNotifications = async () => {
    try {
      const rows = await api.getNotifications({ recipient: user?.email, limit: 10 });
      setNotifications(rows);
    } catch {
      // Keep UI usable even if notifications endpoint is unavailable.
      setNotifications([]);
    }
  };

  useEffect(() => {
    void loadNotifications();
  }, [user?.email]);

  useEffect(() => {
    stream.start();
    const unsubscribe = stream.subscribe((event) => {
      if (event.topic !== 'notification.created' && event.topic !== 'notification.updated') {
        return;
      }
      void loadNotifications();
    });

    return () => {
      unsubscribe();
    };
  }, [user?.email]);

  const formatNotificationTime = (sentAt?: string) => {
    if (!sentAt) {
      return 'just now';
    }

    const parsed = new Date(sentAt);
    if (Number.isNaN(parsed.getTime())) {
      return sentAt;
    }

    const minutes = Math.round((Date.now() - parsed.getTime()) / 60000);
    if (minutes  {
    if (!notification.id || notification.read) {
      return;
    }

    try {
      await api.markNotificationRead(notification.id);
      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id
            ? {
                ...item,
                read: true,
              }
            : item,
        ),
      );
    } catch {
      // Keep silent to avoid disrupting navigation for transient failures.
    }
  };

  const initials = user?.fullName
    ? user.fullName.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U';

  return (
    
      
      {/* Left Side: Menu Toggle + Search */}
      
        
             
        

        
          
          
        
      

      {/* Right Side Actions */}
      
        
        {/* Notifications */}
        
          
            
              
              {unreadCount > 0 && (
                
                  {unreadCount}
                
              )}
            
          
          
            Notifications
            
            {notifications.length === 0 ? (
              
                No notifications yet
              
            ) : (
              notifications.map((notification) => (
                 void markAsRead(notification)}
                >
                  
                    
                      {notification.title || notification.message || 'Notification'}
                    
                    {!notification.read && }
                  
                  {notification.message && (
                    {notification.message}
                  )}
                  {formatNotificationTime(notification.sent_at)}
                
              ))
            )}
          
        

        {/* Quick Settings Button */}
         onNavigate?.('settings')}
          className="relative hover:bg-slate-100 hidden md:flex"
          title="Settings"
        >
          
        

        {/* --- MUI ACCOUNT MENU START --- */}
        
          
            
                {initials}
            
          
        
        
        
             { handleMenuClose(); setProfilePanelOpen(true); }}>
                 Profile
            
            
                 My account
            
            
            
                
                    
                
                Add another account
            
             { handleMenuClose(); onNavigate?.('settings'); }}>
                
                    
                
                Settings
            
            {/* ✅ FIXED: Logout Button now calls handleLogout */}
            
                
                    
                
                Logout
            
        
        {/* --- MUI ACCOUNT MENU END --- */}

      

      {/* User Profile Panel (Slide-over) */}
       setProfilePanelOpen(false)}
      />
    
  );
}