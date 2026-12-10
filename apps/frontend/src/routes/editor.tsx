
import { createFileRoute, redirect } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import apiClient from '#/api/client'
import * as types from '@repo/contract'

export const Route = createFileRoute('/editor')({
  beforeLoad: ({ context }) => {
    if (!context.accessToken) throw redirect({ to: '/login' })
  },
  component: Editor,
})

function Editor() {
  const { accessToken } = Route.useRouteContext()
  const navigate = Route.useNavigate()

  const { register, handleSubmit, formState: { errors } } = useForm<types.NewArticle>({
    resolver: zodResolver(types.NewArticle),
    defaultValues: { title: '', description: '', body: '', tagList: [] }
  })

  const { mutate, isPending, error } = useMutation({
    mutationFn: (data: types.NewArticle) => 
      apiClient.articles.create({ article: data, accessToken: accessToken! }),
    onSuccess: (result) => {
      navigate({ to: '/', params: {} })
    }
  })


  const onSubmit = (data: any) => {
    const tags = typeof data.tagList === 'string' 
      ? data.tagList.split(',').map((t: string) => t.trim()).filter(Boolean)
      : [];
    mutate({ ...data, tagList: tags });
  }

  return (
    <div className="editor-page p-8">
      {error && <ul className="error-messages"><li>create err</li></ul>}
      <form onSubmit={handleSubmit(onSubmit)}>
        <fieldset>
          <fieldset className="form-group">
            <input className="form-control form-control-lg" type="text" placeholder="Название статьи" {...register('title')} />
          </fieldset>
          <fieldset className="form-group">
            <input className="form-control" type="text" placeholder="О чем она будет?" {...register('description')} />
          </fieldset>
          <fieldset className="form-group">
            <textarea className="form-control" rows={8} placeholder="Напиши сюда" {...register('body')}></textarea>
          </fieldset>
          <fieldset className="form-group">
            <input className="form-control" type="text" placeholder="Тут теги" {...register('tagList')} />
          </fieldset>
          <button className="btn btn-lg pull-xs-right btn-primary" type="submit" disabled={isPending}>
            Залить статью
          </button>
        </fieldset>
      </form>
    </div>
  )
}