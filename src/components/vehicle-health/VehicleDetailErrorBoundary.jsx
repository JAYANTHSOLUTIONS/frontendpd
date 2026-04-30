import React from 'react';
import { Button } from '../ui/button';



export class VehicleDetailErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError,
      errorMessage,
      componentStack,
    };
  }

  static getDerivedStateFromError(){
    return {
      hasError,
      errorMessage,
      componentStack,
    };
  }

  componentDidCatch(error, info){
    const errorMessage = error instanceof Error ? error.message );
    console.error('[VehicleDetailErrorBoundary] Vehicle detail panel crashed, error);
    this.setState({
      hasError,
      errorMessage,
      componentStack,
    });
  }

  componentDidUpdate(prevProps){
    if (prevProps.vehicleId == this.props.vehicleId && this.state.hasError) {
      this.setState({ hasError, errorMessage, componentStack);
    }
  }

  private handleRetry = ()=> {
    this.setState({ hasError, errorMessage, componentStack);
  };

  render() {
    if (this.state.hasError) {
      return (
        
          
            Vehicle details temporarily unavailable
            
              The details panel hit a runtime error for {this.props.vehicleId}. You can retry opening this panel
              or go back to the vehicle table.
            
            {this.state.errorMessage && (
              
                Error
                {this.state.errorMessage}
              
            )}
            {this.state.componentStack && (
              
                Component stack
                
                  {this.state.componentStack}
                
              
            )}
            
              Retry Panel
              
                Back to Vehicle List
              
            
          
        
      );
    }

    return this.props.children;
  }
}
