import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const configurePassport = () => {
  console.log('Configuring Passport with GitHub OAuth...');
  console.log('Client ID:', process.env.GITHUB_CLIENT_ID ? 'Set' : 'Missing');
  console.log('Client Secret:', process.env.GITHUB_CLIENT_SECRET ? 'Set' : 'Missing');
  console.log('Callback URL:', process.env.GITHUB_CALLBACK_URL);
  
  passport.use(
    new GitHubStrategy(
      {
        clientID: process.env.GITHUB_CLIENT_ID!,
        clientSecret: process.env.GITHUB_CLIENT_SECRET!,
        callbackURL: process.env.GITHUB_CALLBACK_URL || '/api/auth/github/callback',
      },
      async (accessToken: string, refreshToken: string, profile: any, done: any) => {
        try {
          const githubId = profile.id;
          const username = profile.username;
          const displayName = profile.displayName || username;
          const avatarUrl = profile.photos?.[0]?.value;
          
          // Try to get email from profile, fallback to username@github.local if not available
          let email = profile.emails?.[0]?.value;
          if (!email) {
            console.log('No email in GitHub profile, using fallback email');
            email = `${username}@github.local`;
          }

          let user = await prisma.user.findUnique({
            where: { githubId },
          });

          if (!user) {
            // Only try to find by email if it's a real email (not our fallback)
            if (!email.endsWith('@github.local')) {
              user = await prisma.user.findUnique({
                where: { email },
              });
            }

            if (user) {
              // Update existing user with GitHub info
              user = await prisma.user.update({
                where: { id: user.id },
                data: {
                  githubId,
                  githubUsername: username,
                  avatarUrl,
                },
              });
            } else {
              // Create new user
              user = await prisma.user.create({
                data: {
                  email,
                  username: username || `user_${githubId}`,
                  displayName,
                  avatarUrl,
                  githubId,
                  githubUsername: username,
                },
              });
            }
          }

          return done(null, user);
        } catch (error) {
          return done(error, null);
        }
      }
    )
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await prisma.user.findUnique({
        where: { id },
      });
      done(null, user);
    } catch (error) {
      done(error, null);
    }
  });
};