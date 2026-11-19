
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { SignUpForm } from "@/components/SignUpForm";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { APP_CONFIG } from "@/config/appConfig";

const SignUp = () => {
  return (
    <>
    <Helmet><title>Sign up free | My Headache Experience Journal</title><meta name="description" content="Create your free headache journal account. Open beta includes 8 weeks of Premium, then the free plan continues." /></Helmet>
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary mb-2">My Headache Experience Journal</h1>
          <p className="text-muted-foreground">Participate, understand, and recognize your headaches.</p>
        </div>

        <Card className="w-full">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-center">Create an Account</CardTitle>
            <CardDescription className="text-center">
              Enter your details to create your account
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 rounded-md border border-primary/40 bg-primary/10 p-3 text-sm text-foreground">
              <p className="font-semibold">Open beta: 56 days (8 weeks) of Premium, free</p>
              <p className="text-muted-foreground mt-1">After 56 days, logging headaches and the Standard Doctor PDF stay free. Only AI pattern insights need Premium.</p>
            </div>
            <SignUpForm />
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            {!APP_CONFIG.BETA_MODE && (
              <>
                <div className="relative w-full">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-border"></span>
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-card px-2 text-muted-foreground">Or sign up with</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Button variant="outline">
                    Google
                  </Button>
                  <Button variant="outline">
                    Apple
                  </Button>
                </div>
              </>
            )}
            <p className="text-center text-sm text-muted-foreground mt-4">
              Already have an account?{" "}
              <Link to="/signin" className="text-primary hover:underline">
                Sign In
              </Link>
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
    </>
  );
};

export default SignUp;
