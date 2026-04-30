import React, { useState, useEffect } from "react";

const CookiesConsent = () => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if user has already accepted cookies
    const consent = localStorage.getItem("cookieConsent");
    if (!consent) {
      setIsVisible(true);
    }
  }, []);

  const handleAccept = () => {
    // Save consent to LocalStorage so banner doesn't show again
    localStorage.setItem("cookieConsent", "true");
    setIsVisible(false);
  };

  const handleClose = () => {
    // Just close it for this session (will show again on refresh if not accepted)
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    // ✅ CHANGED: Fixed position at bottom, z-index to stay on top
    
      
        
          
          
            
              
                We use cookies 🍪
              
              
                We use cookies to ensure you get the best experience on our portal. 
                This includes maintaining your login session securely.
              
            
          

          
            
              
                Accept
              
              
                Close
              
            
          

        
      
    
  );
};

export default CookiesConsent;
