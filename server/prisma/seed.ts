import { PrismaClient, MembershipRole, ConversationType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create users (GitHub OAuth users)
  const user1 = await prisma.user.create({
    data: {
      email: 'alice@example.com',
      username: 'alice',
      displayName: 'Alice Johnson',
      githubId: 'github_alice_123',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alice',
    },
  });

  const user2 = await prisma.user.create({
    data: {
      email: 'bob@example.com',
      username: 'bob',
      displayName: 'Bob Smith',
      githubId: 'github_bob_456',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=bob',
    },
  });

  const user3 = await prisma.user.create({
    data: {
      email: 'charlie@example.com',
      username: 'charlie',
      displayName: 'Charlie Davis',
      githubId: 'github_charlie_789',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=charlie',
    },
  });

  console.log('✅ Created users');

  // Create organization
  const org = await prisma.organization.create({
    data: {
      name: 'Acme Corp',
      slug: 'acme-corp',
      domain: 'acme.com',
      logoUrl: 'https://api.dicebear.com/7.x/shapes/svg?seed=acme',
    },
  });

  console.log('✅ Created organization');

  // Create memberships
  const membership1 = await prisma.membership.create({
    data: {
      userId: user1.id,
      organizationId: org.id,
      role: MembershipRole.OWNER,
      title: 'CEO',
    },
  });

  const membership2 = await prisma.membership.create({
    data: {
      userId: user2.id,
      organizationId: org.id,
      role: MembershipRole.ADMIN,
      title: 'Engineering Manager',
    },
  });

  const membership3 = await prisma.membership.create({
    data: {
      userId: user3.id,
      organizationId: org.id,
      role: MembershipRole.MEMBER,
      title: 'Software Developer',
    },
  });

  console.log('✅ Created memberships');

  // Create conversations
  const generalChannel = await prisma.conversation.create({
    data: {
      organizationId: org.id,
      name: 'general',
      description: 'General discussion for the team',
      type: ConversationType.CHANNEL,
      createdById: membership1.id,
    },
  });

  const randomChannel = await prisma.conversation.create({
    data: {
      organizationId: org.id,
      name: 'random',
      description: 'Random conversations and fun stuff',
      type: ConversationType.CHANNEL,
      createdById: membership1.id,
    },
  });

  const dmConversation = await prisma.conversation.create({
    data: {
      organizationId: org.id,
      type: ConversationType.DIRECT_MESSAGE,
      createdById: membership1.id,
    },
  });

  console.log('✅ Created conversations');

  // Add participants to conversations
  await prisma.conversationParticipant.createMany({
    data: [
      // General channel - all members
      { conversationId: generalChannel.id, membershipId: membership1.id },
      { conversationId: generalChannel.id, membershipId: membership2.id },
      { conversationId: generalChannel.id, membershipId: membership3.id },
      
      // Random channel - all members
      { conversationId: randomChannel.id, membershipId: membership1.id },
      { conversationId: randomChannel.id, membershipId: membership2.id },
      { conversationId: randomChannel.id, membershipId: membership3.id },
      
      // DM between Alice and Bob
      { conversationId: dmConversation.id, membershipId: membership1.id },
      { conversationId: dmConversation.id, membershipId: membership2.id },
    ],
  });

  console.log('✅ Added conversation participants');

  // Create some messages
  const message1 = await prisma.message.create({
    data: {
      conversationId: generalChannel.id,
      senderMembershipId: membership1.id,
      content: 'Welcome to the team! 🎉',
    },
  });

  const message2 = await prisma.message.create({
    data: {
      conversationId: generalChannel.id,
      senderMembershipId: membership2.id,
      content: 'Thanks Alice! Excited to be here.',
    },
  });

  const message3 = await prisma.message.create({
    data: {
      conversationId: randomChannel.id,
      senderMembershipId: membership3.id,
      content: 'Anyone want to grab coffee? ☕',
    },
  });

  const dmMessage = await prisma.message.create({
    data: {
      conversationId: dmConversation.id,
      senderMembershipId: membership1.id,
      content: 'Hey Bob, can we chat about the project timeline?',
    },
  });

  console.log('✅ Created messages');

  // Add some reactions
  await prisma.reaction.createMany({
    data: [
      { messageId: message1.id, membershipId: membership2.id, emoji: '👏' },
      { messageId: message1.id, membershipId: membership3.id, emoji: '🎉' },
      { messageId: message3.id, membershipId: membership1.id, emoji: '☕' },
      { messageId: message3.id, membershipId: membership2.id, emoji: '👍' },
    ],
  });

  console.log('✅ Added reactions');
  console.log('🎯 Database seed completed successfully!');
  
  console.log('\n📊 Summary:');
  console.log(`- Users: ${await prisma.user.count()}`);
  console.log(`- Organizations: ${await prisma.organization.count()}`);
  console.log(`- Memberships: ${await prisma.membership.count()}`);
  console.log(`- Conversations: ${await prisma.conversation.count()}`);
  console.log(`- Messages: ${await prisma.message.count()}`);
  console.log(`- Reactions: ${await prisma.reaction.count()}`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });