export type TAuthCollectionCreatePayload = {
  email: string;
  password: string;
  passwordConfirm: string;
};

export type TUserPayloadCreateData = TAuthCollectionCreatePayload;
export type TSuperuserPayloadCreateData = TAuthCollectionCreatePayload;

const createRandomEmailAddress = () => `test${Math.floor(Math.random() * 10000000)}@example.com`;

function createRandomAuthCollectionEmailPasswordData(): TAuthCollectionCreatePayload {
  const email = createRandomEmailAddress();
  return { email, password: email, passwordConfirm: email };
}

const createAuthCollectionPayloadBuilder = () => {
  const init = {
    forCreateData: <T extends TAuthCollectionCreatePayload>(p: T) =>
      ({
        email: p.email,
        password: p.password,
        passwordConfirm: p.passwordConfirm,
      }) as T,
  };

  return {
    ...init,
    forCreateRandomData: () =>
      init.forCreateData(createRandomAuthCollectionEmailPasswordData()),
  };
};

export const userPayloadBuilder = createAuthCollectionPayloadBuilder();
export const superuserPayloadBuilder = createAuthCollectionPayloadBuilder();