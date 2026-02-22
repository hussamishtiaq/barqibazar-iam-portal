import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

export default function OAuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { setAuthTokens } = useAuth(); // You'll need to add this method to AuthContext

  useEffect(() => {
    const handleOAuthCallback =async () => {
      // Extract tokens from URL
      const accessToken = searchParams.get('access');
      const refreshToken = searchParams.get('refresh');
      const provider = searchParams.get('provider');
      const error = searchParams.get('error');

      // Handle errors
      if (error) {
        console.error('OAuth error:', error);
        navigate('/login?error=' + error);
        return;
      }

      // Validate tokens exist
      if (!accessToken || !refreshToken) {
        console.error('Missing OAuth tokens');
        navigate('/login?error=missing_tokens');
        return;
      }

      // Store tokens
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      
      // Update auth context if you have a method for it
      if (setAuthTokens) {
        await setAuthTokens(accessToken, refreshToken);
      }

      // Redirect to dashboard
      console.log(`Successfully authenticated with ${provider}`);
      navigate('/dashboard', { replace: true });
    };

    handleOAuthCallback();
  }, [searchParams, navigate, setAuthTokens]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-border/50 shadow-xl">
        <CardContent className="flex flex-col items-center justify-center py-12">
          <Loader2 className="mb-4 h-12 w-12 animate-spin text-primary" />
          <p className="text-lg font-medium">Completing sign in...</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Please wait while we set up your account
          </p>
        </CardContent>
      </Card>
    </div>
  );
}