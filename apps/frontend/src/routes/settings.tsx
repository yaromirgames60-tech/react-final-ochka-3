import { createFileRoute, redirect } from '@tanstack/react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import apiClient from '#/api/client'
import * as types from '@repo/contract'

export const Route = createFileRoute('/settings')({
  beforeLoad: ({ context }) => {
    if (!context.accessToken) throw redirect({ to: '/login' })
  },
  component: Settings,
})

function Settings() {
  const { accessToken, setAccessToken, user } = Route.useRouteContext()
  const navigate = Route.useNavigate()
  const queryClient = useQueryClient()

  const { register, handleSubmit, formState: { errors } } = useForm<types.UpdateUser>({
    resolver: zodResolver(types.UpdateUser),
    defaultValues: {
      image: user?.image || "",
      username: user?.username || "",
      bio: user?.bio || "",
      email: user?.email || "", 
      password: "", 
    }
  })

  const { mutate, isPending, error } = useMutation({
    mutationFn: (data: types.UpdateUser) => {
      const payload = { ...data };
      
      if (!payload.password || payload.password === "*********") {
        delete payload.password;
      }
      
      console.log("Отправляем на сервер:", payload);
      
      return apiClient.auth.update({ user: payload, accessToken: accessToken! });
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries()
      window.location.href = `/profile/${result.user.username}`;
    },
    onError: (err) => {
      console.error("ОШИБКА ОБНОВЛЕНИЯ:", err);
    }
  })

  const handleLogout = () => {
    setAccessToken(null)
    navigate({ to: '/login' })
  }

  return (
    <div className="settings-page p-8">
      <h1 className="text-4xl font-bold mb-4">твои настройки</h1>
      

      {Object.keys(errors).length > 0 && (
        <ul className="error-messages text-red-500 mb-4">
          {Object.entries(errors).map(([field, err]) => (
            <li key={field}>Ошибка в поле {field}: {err?.message}</li>
          ))}
        </ul>
      )}

      {error && (
        <ul className="error-messages text-red-500 mb-4">
          <li>Ошибка сервера: {error.message}</li>
        </ul>
      )}
      
      <form onSubmit={handleSubmit(data => mutate(data))}>
        <fieldset>
          <fieldset className="form-group">
            <input className="form-control" type="text" placeholder="УРЛ для фото" {...register('image')} />
          </fieldset>
          
          <fieldset className="form-group">
            <input className="form-control form-control-lg" type="text" placeholder="Логин" {...register('email')} />
          </fieldset>
          
          <fieldset className="form-group">
            <textarea className="form-control form-control-lg" rows={8} placeholder="Расскажи о себе" {...register('bio')}></textarea>
          </fieldset>
          
          <fieldset className="form-group">
            <input className="form-control form-control-lg" type="password" placeholder="Новый пароль" {...register('password')} autoComplete="new-password" />
          </fieldset>
          
          <button className="btn btn-lg btn-primary pull-xs-right" type="submit" disabled={isPending}>
            {isPending ? "Загрузка..." : "Подтвердить"}
          </button>
        </fieldset>
      </form>

      <hr />
      
      <button className="btn btn-outline-danger" onClick={handleLogout} type="button">
        Или выходи
      </button>
    </div>
  )
}