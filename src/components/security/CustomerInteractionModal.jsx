import React from 'react';
import { X, Phone, CheckCircle, Clock, User, Bot, Calendar, Download, Play, AlertTriangle } from 'lucide-react'; // Added User, Bot, Calendar, Download, Play, AlertTriangle
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';

// --- Type Definition for Transcript Item (must match backend state) ---


// --- Type Definition for Data Prop (must match your AnalysisResult/Log type) ---



export function CustomerInteractionModal({ onClose, data }: CustomerInteractionModalProps) {
    const interaction = data;

    if (!interaction) {
        return (
            
                
                    
                        
                            Customer Interaction
                            
                                
                            
                        
                    
                    
                        No customer interaction log is available yet from the backend.
                    
                
            
        );
    }
    
    // CRITICAL FIX LOGIC: Check if audio should be displayed
    const isAudioAvailable = !!interaction.audio_url; 

    const handleDownload = () => {
        if (interaction.audio_url) {
            window.open(interaction.audio_url, '_blank');
        } else {
            alert("Audio file path is not ready or unavailable.");
        }
    };

    return (
        
            
                
                    
                        
                             
                                
                            
                            
                                Customer Engagement Agent - Voice Interaction
                                
                                    Autonomous AI agent conversation with vehicle owner
                                
                            
                        
                        
                            
                        
                    
                

                
                    {/* Interaction Metadata */}
                    
                        
                            
                                Customer
                                {interaction.customerName}
                            
                            
                                VIN
                                {interaction.vin}
                            
                            
                                Channel
                                
                                    
                                    {interaction.channel}
                                
                            
                            
                                Duration
                                
                                    
                                    {interaction.duration}
                                
                            
                        
                    

                    {/* Interaction Status */}
                    
                        
                            
                            {interaction.status === 'success' ? 'Call Completed Successfully' : 'Call Failed'}
                        
                        
                            Appointment Auto-Scheduled
                        
                    

                    

                    {/* Transcript */}
                    
                        
                            
                            Conversation Transcript
                        

                        {interaction.transcript.map((message) => (
                            
                                
                                    
                                        
                                            {message.speaker}
                                        
                                        {message.time}
                                        {message.isVoice && (
                                            
                                                Voice
                                            
                                        )}
                                    
                                    {message.text}
                                
                            
                        ))}
                    

                    

                    {/* Outcome Summary */}
                    
                        
                            
                            Interaction Outcome
                        
                        
                            
                                
                                
                                    Appointment: {interaction.scheduledDate}
                                
                            
                            
                                
                                
                                    Customer Sentiment: {interaction.customerSentiment}
                                
                            
                        
                    
                

                {/* 🔊 FOOTER WITH AUDIO PLAYER (The solution to the audio problem) */}
                
                    
                    {isAudioAvailable ? (
                        // Audio Player is visible
                        
                            
                                
                            
                            
                                
                                Your browser does not support the audio element.
                            
                        
                    ) : (
                        // Audio unavailable message is visible
                        
                            
                            Audio path pending or not processed.
                        
                    )}
                    
                    
                        
                            
                            Download MP3
                        
                        
                            Close Log
                        
                    
                
            
        
    );
}