import RevealAnimation from '../animation/RevealAnimation';
import SignupForm from './SignupForm';
import SocialAuth from './SocialAuth';

const SignupHero = () => {
  return (
    <section className="pt-[120px] pb-[70px] lg:pt-[180px] lg:pb-[100px]">
      <div className="main-container">
        <RevealAnimation delay={0.1}>
          <div className="mx-auto w-full max-w-[866px] overflow-hidden rounded-[20px] bg-cover bg-center bg-no-repeat sm:bg-[url('/images/syllabus-gradient-grain.jpg')] sm:p-[70px] md:rounded-4xl">
            <RevealAnimation delay={0.1}>
              <div className="bg-background-1 dark:bg-background-6 max-w-[400px] rounded-[20px] px-8 py-14">
                <SignupForm />
                <div className="py-8 text-center">
                  <p className="text-tagline-2 text-secondary dark:text-accent font-normal">Or</p>
                </div>
                <div>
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

SignupHero.displayName = 'SignupHero';
export default SignupHero;
