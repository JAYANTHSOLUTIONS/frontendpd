import React from 'react';
import { Button } from '../ui/button';



export class DiagnosisErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  static getDerivedStateFromError(error): DiagnosisErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error instanceof Error ? error.message : 'Unknown diagnosis page error',
    };
  }

  componentDidCatch(error): void {
    console.error('[DiagnosisErrorBoundary] Diagnosis page crashed:', error);
  }

  private handleRetry = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (!this.state.hasError) {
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
