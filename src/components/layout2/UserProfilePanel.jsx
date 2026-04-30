import { useState, useEffect } from 'react';
import { X, LogOut, Mail, Phone, Building } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Separator } from '../ui/separator';
import { Avatar, AvatarFallback } from '../ui/avatar';
import { useAuth } from '../../context/AuthContext';


export function UserProfilePanel({ isOpen, onClose }: UserProfilePanelProps) {
  const { user, logout } = useAuth();
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    plant: '',
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: '',
        plant: user.plant || '',
      });
    }
  }, [user]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    setSaveMessage('');
    
    try {
      // Simulate API call - replace with actual API endpoint
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Store in localStorage for persistence
      const userData = {
        ...user,
        fullName: formData.fullName,
        email: formData.email,
        plant: formData.plant,
      };
      localStorage.setItem('userProfile', JSON.stringify(userData));
      
      setSaveMessage('Changes saved successfully');
      setIsEditing(false); // Exit edit mode after successful save
      setTimeout(() => setSaveMessage(''), 3000);
    } catch (error) {
      setSaveMessage('Failed to save changes. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const initials = formData.fullName
    ? formData.fullName.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase()
    : 'U';

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      

      {/* Slide Panel */}
      
        
          {/* Header */}
          
            
              
                
                  
                    {initials}
                  
                
                
                  {formData.fullName || 'Guest User'}
                  
                    
                    {formData.email || 'guest@example.com'}
                  
                  
                    {user?.role || 'Viewer'} • {formData.plant || 'HQ'}
                  
                
              
              
                
              
            
          

          {/* Content */}
          
            
              {/* Personal Information Section */}
              
                Personal Information
                
                  
                    
                      Full Name
                    
                     handleInputChange('fullName', e.target.value)}
                      disabled={!isEditing}
                      className="h-11 bg-slate-50 border-slate-300 focus:bg-white disabled:opacity-60 disabled:cursor-not-allowed"
                      placeholder="Enter your full name"
                    />
                  
                  
                    
                      Email Address
                    
                    
                      
                       handleInputChange('email', e.target.value)}
                        disabled={!isEditing}
                        className="pl-10 h-11 bg-slate-50 border-slate-300 focus:bg-white disabled:opacity-60 disabled:cursor-not-allowed"
                        placeholder="your.email@example.com"
                      />
                    
                  
                  
                    
                      Phone Number
                    
                    
                      
                       handleInputChange('phone', e.target.value)}
                        disabled={!isEditing}
                        placeholder="+1 (555) 000-0000"
                        className="pl-10 h-11 bg-slate-50 border-slate-300 focus:bg-white disabled:opacity-60 disabled:cursor-not-allowed"
                      />
                    
                  
                  
                    
                      Plant/Location
                    
                    
                      
                       handleInputChange('plant', e.target.value)}
                        disabled={!isEditing}
                        className="pl-10 h-11 bg-slate-50 border-slate-300 focus:bg-white disabled:opacity-60 disabled:cursor-not-allowed"
                        placeholder="Enter location"
                      />
                    
                  
                
              

              {/* Role & Permissions Section */}
              
                Role & Permissions
                
                  
                    
                      
                        Role
                        
                          {user?.role || 'Viewer'}
                        
                      
                    
                  
                  
                    
                      
                        Access Level
                        Full Access
                      
                    
                  
                
              

              {/* Action Buttons */}
              
                
                   setIsEditing(!isEditing)}
                    variant="outline"
                    className="flex-1 h-12 text-base font-semibold border-2 border-slate-300 text-slate-700 hover:bg-slate-50 transition-all"
                  >
                    {isEditing ? 'Cancel' : 'Edit'}
                  
                  
                    {isSaving ? 'Saving...' : 'Save Changes'}
                  
                
                
                {/* Success Notification */}
                {saveMessage && (
                  
                    
                      {saveMessage.includes('success') && ()}
                      {saveMessage}
                    
                  
                )}
              

              {/* Account Actions */}
              
                
                  Account Actions
                
                
                  
                  Sign Out
                
              
            
          
        
      
    
  );
}
