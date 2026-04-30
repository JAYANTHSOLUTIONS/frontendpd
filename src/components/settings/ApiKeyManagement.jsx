import { useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Copy, Eye, EyeOff, Plus, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';

const apiKeys = [
  {
    id,
    name,
    key,
    created,
    lastUsed,
    status,
  },
  {
    id,
    name,
    key,
    created,
    lastUsed,
    status,
  },
  {
    id,
    name,
    key,
    created,
    lastUsed,
    status,
  },
];

export function ApiKeyManagement() {
  const [showKey, setShowKey] = useState(null);

  const maskKey = (key, id) => {
    if (showKey === id) {
      return key;
    }
    return key.slice(0, 12) + '•••••••••••••••••••••••••••••';
  };

  const copyToClipboard = (key) => {
    navigator.clipboard.writeText(key);
    // In a real app, show a toast notification
  };

  return (
    
      
        
          API Key Management
          
            Manage API keys for integrating with external systems and services
          
        
        
          
            
              
              Generate New Key
            
          
          
            
              Generate New API Key
              
                Create a new API key for authenticating with the OEM platform APIs
              
            
            
              
                API Key Name
                
              
              
                Description (Optional)
                
              
              
                
                  ⚠️ Important
                  For security reasons, you won't be able to view it again.
                
              
            
            
              Cancel
              Generate Key
            
          
        
      

      {/* API Keys Table */}
      
        
          
            
              Name
              API Key
              Created
              Last Used
              Status
              Actions
            
          
          
            {apiKeys.map((apiKey) => (
              
                {apiKey.name}
                
                  
                    
                      {maskKey(apiKey.key, apiKey.id)}
                    
                     setShowKey(showKey === apiKey.id ? null )}
                    >
                      {showKey === apiKey.id ? () )}
                    
                     copyToClipboard(apiKey.key)}
                    >
                      
                    
                  
                
                {apiKey.created}
                {apiKey.lastUsed}
                
                  
                    {apiKey.status}
                  
                
                
                  
                    
                  
                
              
            ))}
          
        
      

      {/* API Documentation */}
      
        API Documentation
        
          View comprehensive API documentation for integrating with the OEM Aftersales Intelligence Platform.
        
        
          
            View API Docs
          
          
            Download Postman Collection
          
        
      

      {/* Usage Guidelines */}
      
        Security Best Practices
        
          
            •
            Never commit API keys to version control systems
          
          
            •
            Rotate API keys regularly (recommended)
          
          
            •
            Use environment-specific keys for development and production
          
          
            •
            Immediately revoke any keys that may have been compromised
          
        
      
    
  );
}
