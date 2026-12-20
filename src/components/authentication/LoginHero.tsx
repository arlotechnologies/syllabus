import Link from 'next/link';

import LoginForm from './LoginForm';
import SocialAuth from './SocialAuth';
import RevealAnimation from '../animation/RevealAnimation';

const LoginHero = () => {
  return (
    <section className="pt-[120px] pb-[70px] lg:pt-[180px] lg:pb-[100px]">
      <div className="main-container">
        <RevealAnimation delay={0.1}>
          <div className="mx-auto w-full max-w-[866px] overflow-hidden rounded-4xl bg-cover bg-center bg-no-repeat sm:bg-[url('/images/syllabus-gradient-green.jpg')] sm:p-[70px]">
            <RevealAnimation delay={0.1}>
              <div className="bg-background-1 dark:bg-background-6 max-w-[400px] rounded-[20px] px-8 py-14">
                <LoginForm />
                <div>
                  <p className="text-tagline-2 text-secondary dark:text-accent flex items-center justify-center gap-1 text-center font-normal">
                    Not registered yet?
                    <Link href="/signup" className="text-tagline-1 footer-link-v2 font-medium">
                      Create an Account
                    </Link>
                  </p>
                  <div className="py-8 text-center">
                    <p className="text-tagline-2 text-secondary dark:text-accent font-normal">Or</p>
                  </div>
                  <SocialAuth />
                </div>
              </div>
            </RevealAnimation>
          </div>
        </RevealAnimation>
      </div>
    </section>
  );
};

LoginHero.displayName = 'LoginHero';
export default LoginHero;
