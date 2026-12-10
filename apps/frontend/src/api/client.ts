import fetcher from "./fetcher";
import * as types from "@repo/contract";

const allArticlesFn = async () => {
  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles",
    headers: {},
    method: "get",
  });
};

const registerFn = async ({ email, username, password }: types.NewUser) => {
  return fetcher<types.UserResponse>({
    path: "/users",
    headers: {} as const,
    body: JSON.stringify({ user: { email, username, password } }),
    method: "post",
  });
};

const allTagsFn = async () => {
  return fetcher<types.TagsResponse>({
    path: "/tags",
    headers: {} as const,
    method: "get",
  });
};

const getMeFn = async ({ accessToken }: { accessToken: string | null }): Promise<types.UserResponse> => {
  return fetcher<types.UserResponse>({
    path: "/user",
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : {},
    method: "get",
  });
};

const loginFn = async ({ email, password }: types.LoginUser): Promise<types.UserResponse> => {
  return fetcher<types.UserResponse>({
    path: "/users/login",
    method: "post",
    headers: {} as const,
    body: JSON.stringify({ user: { email, password } }),
  });
};


const updateUserFn = async ({ 
  user, 
  accessToken 
}: { 
  user: types.UpdateUser; 
  accessToken: string 
}): Promise<types.UserResponse> => {
  return fetcher<types.UserResponse>({
    path: "/user",
    method: "put",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ user }),
  });
};


const createArticleFn = async ({ 
  article, 
  accessToken 
}: { 
  article: types.NewArticle; 
  accessToken: string 
}): Promise<types.SingleArticleResponse> => {
  return fetcher<types.SingleArticleResponse>({
    path: "/articles",
    method: "post",
    headers: { Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ article }),
  });
};


const getProfileFn = async ({ username }: { username: string }): Promise<types.ProfileResponse> => {
  return fetcher<types.ProfileResponse>({
    path: `/profiles/${username}`,
    headers: {},
    method: "get",
  });
};


const getArticlesByAuthorFn = async ({ username }: { username: string }): Promise<types.MultipleArticlesResponse> => {
  return fetcher<types.MultipleArticlesResponse>({
    path: "/articles",
    headers: {},
    method: "get",
    searchParams: { author: username },
  });
};

export default {
  tags: { all: allTagsFn },
  articles: {
    all: allArticlesFn,
    create: createArticleFn,
    byAuthor: getArticlesByAuthorFn,
  },
  profiles: {
    get: getProfileFn,
  },
  auth: {
    login: loginFn,
    register: registerFn,
    me: getMeFn,
    update: updateUserFn,
  },
};