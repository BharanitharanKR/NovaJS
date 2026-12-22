export type User = { id: number; name: string; role: string; bio: string };

const USERS: User[] = [
  {
    id: 1,
    name: "Ada Lovelace",
    role: "Analyst",
    bio: "Wrote the first published algorithm for a machine."
  },
  {
    id: 2,
    name: "Grace Hopper",
    role: "Compiler pioneer",
    bio: "Built the first compiler and popularised the term “debugging”."
  },
  {
    id: 3,
    name: "Alan Turing",
    role: "Theorist",
    bio: "Formalised computation with the Turing machine."
  }
];

const delay = <T>(value: T, ms = 400) =>
  new Promise<T>(resolve => setTimeout(() => resolve(value), ms));

// Stand-ins for real network calls.
export const listUsers = () => delay(USERS);
export const getUser = (id: number) => delay(USERS.find(user => user.id === id));
