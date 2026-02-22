import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle2, XCircle, Loader2 } from 'lucide-react';
import { getErrorMessage } from '@/lib/errorHandler';
import api from '@/services/api';

export default function VerifyEmail() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [isVerifying, setIsVerifying] = useState(true);
  const [verificationSuccess, setVerificationSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get('token');
      
      if (!token) {
        setErrorMessage('No verification token found in the URL');
        setIsVerifying(false);
        return;
      }

      try {
        const response = await api.post('/users/verify-email', { token });
        
        setVerificationSuccess(true);
        toast({
          title: 'Email verified!',
          description: 'You can now log in to your account.',
        });
        
        // Redirect to login after 3 seconds
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } catch (error) {
        setErrorMessage(getErrorMessage(error));
        toast({
          title: 'Verification failed',
          description: getErrorMessage(error),
          variant: 'destructive',
        });
      } finally {
        setIsVerifying(false);
      }
    };

    verifyEmail();
  }, [searchParams, navigate, toast]);

  // Loading state
  if (isVerifying) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md border-border/50 shadow-xl">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
            <p className="text-muted-foreground">Verifying your email...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Success state
  if (verificationSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 via-transparent to-green-500/5" />
        
        <Card className="relative w-full max-w-md animate-fade-in border-border/50 shadow-xl">
          <CardHeader className="space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-green-500 shadow-lg">
              <CheckCircle2 className="h-7 w-7 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl font-bold">Email Verified!</CardTitle>
              <CardDescription className="mt-1">
                Your email has been successfully verified
              </CardDescription>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <div className="rounded-lg bg-muted p-4 text-center text-sm text-muted-foreground">
              <p>Redirecting to login page...</p>
              <Loader2 className="mx-auto mt-2 h-5 w-5 animate-spin" />
            </div>

            <Link to="/login" className="block">
              <Button className="h-11 w-full">
                Go to Login Now
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="absolute inset-0 bg-gradient-to-br from-destructive/5 via-transparent to-destructive/5" />
      
      <Card className="relative w-full max-w-md animate-fade-in border-border/50 shadow-xl">
        <CardHeader className="space-y-4 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-destructive shadow-lg">
            <XCircle className="h-7 w-7 text-destructive-foreground" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">Verification Failed</CardTitle>
            <CardDescription className="mt-1">
              {errorMessage || 'Unable to verify your email'}
            </CardDescription>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-muted p-4 text-sm text-muted-foreground">
            <p>The verification link may be expired or invalid.</p>
          </div>

          <Link to="/register" className="block">
            <Button className="h-11 w-full">
              Register Again
            </Button>
          </Link>

          <Link to="/login" className="block">
            <Button variant="outline" className="h-11 w-full">
              Back to Login
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}