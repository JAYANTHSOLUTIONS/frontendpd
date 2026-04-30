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
    id: '1',
    name: 'Production API Key',
    key: 'pk_live_51JxY2zK3b4c5d6e7f8g9h0i1j2k3l4m',
    created: '2024-11-15',
    lastUsed: '2 hours ago',
    status: 'active',
  },
  {
    id: '2',
    name: 'Development API Key',
    key: 'pk_test_51JxY2zK3b4c5d6e7f8g9h0i1j2k3l4m',
    created: '2024-10-20',
    lastUsed: '1 day ago',
    status: 'active',
  },
  {
    id: '3',
    name: 'Legacy API Key',
    key: 'pk_old_51JxY2zK3b4c5d6e7f8g9h0i1j2k3l4m',
    created: '2024-06-10',
    lastUsed: '3 months ago',
    status: 'inactive',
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
                
              
              
                
                  ⚠️ Important: Copy and save your API key immediately after generation.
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
                    
                     setShowKey(showKey === apiKey.id ? null : apiKey.id)}
                    >
                      {showKey === apiKey.id ? () : ()}
                    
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
            Rotate API keys regularly (recommended: every 90 days)
          
          
            •
            Use environment-specific keys for development and production
          
          
            •
            Immediately revoke any keys that may have been compromised
          
        
      
    
  );
}
