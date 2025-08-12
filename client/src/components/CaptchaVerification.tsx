import React, { useState, useEffect } from 'react';
import { Shield, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';

interface CaptchaVerificationProps {
  onVerified: () => void;
}

interface CaptchaChallenge {
  question: string;
  answer: number;
}

export function CaptchaVerification({ onVerified }: CaptchaVerificationProps) {
  const [challenge, setChallenge] = useState<CaptchaChallenge>({ question: '', answer: 0 });
  const [userAnswer, setUserAnswer] = useState('');
  const [error, setError] = useState('');

  const generateChallenge = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const operations = ['+', '-', '*'];
    const operation = operations[Math.floor(Math.random() * operations.length)];
    
    let answer: number;
    let question: string;
    
    switch (operation) {
      case '+':
        answer = num1 + num2;
        question = `${num1} + ${num2} = ?`;
        break;
      case '-':
        answer = Math.max(num1, num2) - Math.min(num1, num2);
        question = `${Math.max(num1, num2)} - ${Math.min(num1, num2)} = ?`;
        break;
      case '*':
        const smallNum1 = Math.floor(Math.random() * 5) + 1;
        const smallNum2 = Math.floor(Math.random() * 5) + 1;
        answer = smallNum1 * smallNum2;
        question = `${smallNum1} × ${smallNum2} = ?`;
        break;
      default:
        answer = num1 + num2;
        question = `${num1} + ${num2} = ?`;
    }
    
    setChallenge({ question, answer });
    setUserAnswer('');
    setError('');
  };

  useEffect(() => {
    generateChallenge();
  }, []);

  const handleVerify = () => {
    const answer = parseInt(userAnswer);
    if (isNaN(answer)) {
      setError('Please enter a valid number');
      return;
    }
    
    if (answer === challenge.answer) {
      onVerified();
    } else {
      setError('Incorrect answer. Please try again.');
      generateChallenge();
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleVerify();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <Card>
          <CardContent className="p-8 text-center">
            <div className="mx-auto h-16 w-16 bg-yellow-100 dark:bg-yellow-900/30 rounded-2xl flex items-center justify-center mb-6">
              <Shield className="h-8 w-8 text-yellow-600 dark:text-yellow-400" />
            </div>
            
            <h2 className="text-2xl font-bold mb-2">Verify You're Human</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-8">
              Complete this quick verification to prevent spam and ensure a safe experience for everyone.
            </p>
            
            {/* Captcha Challenge */}
            <div className="bg-slate-100 dark:bg-slate-700 rounded-xl p-6 mb-6">
              <div className="text-2xl font-mono font-bold text-center mb-4 tracking-wider">
                {challenge.question}
              </div>
              <Input
                type="text"
                placeholder="Enter the answer"
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                onKeyPress={handleKeyPress}
                className="text-center text-xl font-semibold"
              />
              {error && (
                <p className="text-red-500 text-sm mt-2">{error}</p>
              )}
            </div>
            
            <Button 
              onClick={handleVerify} 
              className="w-full mb-4"
              disabled={!userAnswer.trim()}
            >
              Verify & Start Chatting
            </Button>
            
            <Button 
              variant="ghost" 
              size="sm"
              onClick={generateChallenge}
              className="text-slate-500 hover:text-primary"
            >
              <RotateCcw className="h-4 w-4 mr-1" />
              Get a new challenge
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
