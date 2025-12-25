export const login = async (email: string, password: string) => {
  const login = await prisma.user.findUnique({});
};
