import React, { useState } from 'react';
import { SplashScreen } from './SplashScreen';
import { WelcomeScreen } from './WelcomeScreen';
import { GoogleAuthScreen } from './GoogleAuthScreen';
import { ConnectServicesScreen } from './ConnectServicesScreen';
import { IndexingScreen } from './IndexingScreen';
import { SuccessScreen } from './SuccessScreen';
import { authenticationService } from '../../services/AuthenticationService';
import { UserProfile } from '../../services/SessionManager';

export type OnboardingStep =
  | 'splash'
  | 'welcome'
  | 'google_auth'
  | 'connect_services'
  | 'indexing'
  | 'success';

interface OnboardingFlowProps {
  initialStep?: OnboardingStep;
  onCompleteOnboarding: () => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  initialStep = 'splash',
  onCompleteOnboarding,
}) => {
  const [currentStep, setCurrentStep] = useState<OnboardingStep>(initialStep);
  const [, setAuthenticatedUser] = useState<UserProfile | null>(() => {
    const session = authenticationService.restoreSession();
    return session ? session.user : null;
  });

  const handleSplashDone = () => {
    // If user is already authenticated, jump to connect services or home
    if (authenticationService.isAuthenticated()) {
      setCurrentStep('connect_services');
    } else {
      setCurrentStep('welcome');
    }
  };

  const handleWelcomeContinue = async () => {
    if (authenticationService.isAuthenticated()) {
      setCurrentStep('connect_services');
    } else {
      try {
        const session = await authenticationService.loginWithGoogle();
        setAuthenticatedUser(session.user);
        setCurrentStep('connect_services');
      } catch (err) {
        console.warn('Google Auth popup closed or failed', err);
        setCurrentStep('google_auth');
      }
    }
  };

  const handleAuthSuccess = (user: UserProfile) => {
    setAuthenticatedUser(user);
    setCurrentStep('connect_services');
  };

  const handleConnectContinue = () => {
    setCurrentStep('indexing');
  };

  const handleIndexingComplete = () => {
    setCurrentStep('success');
  };

  const handleSuccessStartSearching = () => {
    authenticationService.completeOnboarding();
    onCompleteOnboarding();
  };

  return (
    <div className="min-h-screen w-full bg-[#f8f9fa] dark:bg-[#121316]">
      {currentStep === 'splash' && <SplashScreen onNext={handleSplashDone} />}

      {currentStep === 'welcome' && (
        <WelcomeScreen onContinueGoogle={handleWelcomeContinue} />
      )}

      {currentStep === 'google_auth' && (
        <GoogleAuthScreen
          onSuccess={handleAuthSuccess}
          onBack={() => setCurrentStep('welcome')}
        />
      )}

      {currentStep === 'connect_services' && (
        <ConnectServicesScreen
          onContinue={handleConnectContinue}
          onBack={() => setCurrentStep('welcome')}
        />
      )}

      {currentStep === 'indexing' && (
        <IndexingScreen onComplete={handleIndexingComplete} />
      )}

      {currentStep === 'success' && (
        <SuccessScreen onStartSearching={handleSuccessStartSearching} />
      )}
    </div>
  );
};
