import { createFileRoute } from "@tanstack/react-router";
import apiClient from "#/api/client";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as types from "@repo/contract";

export const Route = createFileRoute("/register")({
  component: Register,
});

function Register() {
  const { register, formState, handleSubmit } = useForm({
    resolver: zodResolver(types.NewUser),
    defaultValues: {
      // Хитрость: задаем фейковый email, чтобы Zod не ругался на пустое поле
      email: "placeholder@example.com" 
    }
  });

  const { setAccessToken } = Route.useRouteContext();
  const navigate = Route.useNavigate();

  const { error, isPending, mutate } = useMutation<
    types.UserResponse,
    types.HTTPValidationError,
    types.NewUser
  >({
    mutationFn: apiClient.auth.register,
    onSuccess: (result) => {
      setAccessToken(result.user.token);
      navigate({ to: "/" });
    },
  });


  const onSubmit = (data: any) => {
    mutate({
      ...data,
      email: data.username
    });
  };

  return isPending ? (
    <p>Загрузка...</p>
  ) : (
    <form
      method="post"
      onSubmit={handleSubmit(onSubmit)}
    >
      {error ? (
        <p>Ошибка: {error.detail?.at(0)?.msg ?? "Неизвестная ошибка"}</p>
      ) : null}

      <input 
        type="text" 
        placeholder="Логин (ваша почта)" 
        {...register("username")} 
      />
      <p>{formState.errors.username?.message}</p>
    
      
      <input 
        type="password" 
        placeholder="Пароль" 
        {...register("password")} 
      />
      <p>{formState.errors.password?.message}</p>
      
      <button type="submit">Зарегистрироваться</button>
    </form>
  );
}