import { useEffect, useState } from 'react'

export function useEntityDetail(loader, id) {
  const [result, setResult] = useState({ id: null, status: 'loading', data: null, error: '' })

  useEffect(() => {
    let active = true
    loader(id).then(data => {
      if (active) setResult({ id, status: 'success', data, error: '' })
    }).catch(error => {
      if (active) {
        setResult({
          id,
          status: error.status === 404 ? 'notFound' : 'error',
          data: null,
          error: error.message
        })
      }
    })
    return () => { active = false }
  }, [loader, id])

  return result.id === id ? result : { id, status: 'loading', data: null, error: '' }
}
