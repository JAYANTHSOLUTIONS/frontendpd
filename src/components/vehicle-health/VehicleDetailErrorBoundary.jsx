import React from 'react';
import { Button } from '../ui/button';



export class VehicleDetailErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      componentStack: '',
    };
  }

  static getDerivedStateFromError(): VehicleDetailErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: 'Unknown runtime error',
      componentStack: '',
    };
  }

  componentDidCatch(error, info: React.ErrorInfo): void {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error('[VehicleDetailErrorBoundary] Vehicle detail panel crashed:', error);
    this.setState({
      hasError: true,
      errorMessage,
      componentStack: info.componentStack || '',
    });
  }

  componentDidUpdate(prevProps): void {
    if (prevProps.vehicleId !== this.props.vehicleId && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: '', componentStack: '' });
    }
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, errorMessage: '', componentStack: '' });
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
