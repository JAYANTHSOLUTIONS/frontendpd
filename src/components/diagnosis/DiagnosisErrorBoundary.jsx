import React from 'react';
import { Button } from '../ui/button';



export class DiagnosisErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError,
      errorMessage,
    };
  }

  static getDerivedStateFromError(error){
    return {
      hasError,
      errorMessage,
    };
  }

  componentDidCatch(error){
    console.error('[DiagnosisErrorBoundary] Diagnosis page crashed, error);
  }

  private handleRetry = () => {
    this.setState({ hasError, errorMessage);
  };

  render() {
    if (this.state.hasError) {
      return this.props.children;
    }

    return (
      
        Diagnosis page temporarily unavailable
        A runtime error occurred while opening the Diagnosis Agent page.
        {this.state.errorMessage && (
          
            {this.state.errorMessage}
          
        )}
        
          Retry
          Back to Vehicle Health
        
      
    );
  }
}
