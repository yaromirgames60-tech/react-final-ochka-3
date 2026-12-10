import { createFileRoute, Link } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import apiClient from '#/api/client'

export const Route = createFileRoute('/profile/$username')({
  component: Profile,
})

function Profile() {
  const { username } = Route.useParams()
  const { user } = Route.useRouteContext()

  const { data: profileData, isPending: profileLoading, error: profileError } = useQuery({
    queryKey: ['profile', username],
    queryFn: () => apiClient.profiles.get({ username })
  })

  const { data: articlesData, isPending: articlesLoading } = useQuery({
    queryKey: ['articles', 'author', username],
    queryFn: () => apiClient.articles.byAuthor({ username })
  })

  if (profileLoading || articlesLoading) return <p className="p-8">Загрузка...</p>
  
  if (profileError) return <p className="p-8 text-red-500">Нету такого профиля.</p>
  if (!profileData) return <p className="p-8">Нету профиля</p>

  return (
    <div className="profile-page p-8">
      <div className="user-info text-center bg-gray-100 p-8">
        <div className="container">
          <img src={profileData.profile.image || 'https://static.productionready.io/images/smiley-cyrus.jpg'} className="user-img rounded-full w-24 h-24 mx-auto" alt={username} />
          <h4 className="font-bold text-xl mt-4">{profileData.profile.username}</h4>
          <p>{profileData.profile.bio}</p>
        </div>
      </div>

      <div className="container mt-8">
        <h2 className="text-2xl font-bold mb-4">My Articles</h2>
        
        {!articlesData?.articles || articlesData.articles.length === 0 ? (
          <p>Статей щас нет</p>
        ) : (
          <div className="grid gap-4">
            {articlesData.articles.map(article => (
              <div key={article.slug} className="article-preview border p-4 rounded">
                <h3 className="text-lg font-bold">{article.title}</h3>
                <p className="text-gray-600">{article.description}</p>
                <Link to="/" className="text-blue-500 text-sm mt-2 block">больше</Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}