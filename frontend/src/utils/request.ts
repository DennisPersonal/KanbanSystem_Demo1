import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios'
import { message } from 'antd'
import { STORAGE_KEYS } from '@/config'
import { API_CONFIG } from '@/config'

// 创建axios实例
const createAxiosInstance = (): AxiosInstance => {
  const instance = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
    timeout: API_CONFIG.timeout,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  // 请求拦截器
  instance.interceptors.request.use(
    (config) => {
      // 添加token到请求头
      // 兼容 'token' (旧) 和 'mes_token' (新) 两种 key
      let token = localStorage.getItem(STORAGE_KEYS.token) || localStorage.getItem('token');
      // JWT token 应该包含两个点，否则是无效的，尝试清除
      if (token && token.split('.').length !== 3) {
        localStorage.removeItem(STORAGE_KEYS.token);
        localStorage.removeItem('token');
        token = null;
      }
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      
      // 添加请求时间戳防止缓存
      if (config.method?.toLowerCase() === 'get') {
        config.params = {
          ...config.params,
          _t: Date.now(),
        }
      }
      
      return config
    },
    (error) => {
      return Promise.reject(error)
    }
  )

  // 响应拦截器
  instance.interceptors.response.use(
    (response: AxiosResponse) => {
      const { data } = response
      
      // 处理API响应格式
      if (data && typeof data === 'object') {
        // 检查错误字段（兼容多种格式）
        if (data.error === true || data.success === false) {
          // API返回错误
          const errorMessage = data.message || '请求失败'
          message.error(errorMessage)
          return Promise.reject(new Error(errorMessage))
        }
        
        // 如果返回success: true，直接返回data.data（不含headers等非序列化字段）
        if (data.success === true && data.data !== undefined) {
          return { data: data.data, status: response.status, statusText: response.statusText }
        }
      }
      
      return response
    },
    (error) => {
      // 处理HTTP错误
      if (error.response) {
        const { status, data } = error.response
        
        switch (status) {
          case 400:
            message.error(data?.message || '请求参数错误')
            break
          case 401:
            message.error('登录已过期，请重新登录')
            // 清除token并跳转到登录页
            localStorage.removeItem(STORAGE_KEYS.token)
            localStorage.removeItem(STORAGE_KEYS.user)
            window.location.href = '/login'
            break
          case 403:
            message.error('权限不足，无法访问')
            break
          case 404:
            message.error('请求的资源不存在')
            break
          case 429:
            message.error('请求过于频繁，请稍后再试')
            break
          case 500:
            message.error('服务器内部错误')
            break
          case 502:
          case 503:
          case 504:
            message.error('服务器暂时不可用，请稍后再试')
            break
          default:
            message.error(`请求失败: ${status}`)
        }
      } else if (error.request) {
        // 请求已发出但没有响应
        message.error('网络连接失败，请检查网络设置')
      } else {
        // 请求配置错误
        message.error('请求配置错误')
      }
      
      return Promise.reject(error)
    }
  )

  return instance
}

// 创建请求实例
const request = createAxiosInstance()

// 重试请求函数
const retryRequest = async <T>(
  fn: () => Promise<AxiosResponse<T>>,
  retries = API_CONFIG.retryCount,
  delay = API_CONFIG.retryDelay
): Promise<AxiosResponse<T>> => {
  try {
    return await fn()
  } catch (error) {
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, delay))
      return retryRequest(fn, retries - 1, delay)
    }
    throw error
  }
}

// 封装常用请求方法
export const http = {
  // GET请求
  get: <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    return retryRequest(() => request.get(url, config)).then(res => res.data?.data || res.data)
  },
  
  // POST请求
  post: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    return retryRequest(() => request.post(url, data, config)).then(res => res.data?.data || res.data)
  },
  
  // PUT请求
  put: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    return retryRequest(() => request.put(url, data, config)).then(res => res.data?.data || res.data)
  },
  
  // DELETE请求
  delete: <T = any>(url: string, config?: AxiosRequestConfig): Promise<T> => {
    return retryRequest(() => request.delete(url, config)).then(res => res.data?.data || res.data)
  },
  
  // PATCH请求
  patch: <T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> => {
    return retryRequest(() => request.patch(url, data, config)).then(res => res.data?.data || res.data)
  },
  
  // 上传文件
  upload: <T = any>(url: string, file: File, config?: AxiosRequestConfig): Promise<T> => {
    const formData = new FormData()
    formData.append('file', file)
    
    const uploadConfig: AxiosRequestConfig = {
      ...config,
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config?.headers,
      },
    }
    
    return retryRequest(() => request.post(url, formData, uploadConfig)).then(res => res.data?.data || res.data)
  },
  
  // 下载文件
  download: (url: string, filename?: string, config?: AxiosRequestConfig): Promise<void> => {
    return request.get(url, {
      ...config,
      responseType: 'blob',
    }).then(response => {
      const blob = new Blob([response.data])
      const downloadUrl = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = downloadUrl
      link.download = filename || 'download'
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      window.URL.revokeObjectURL(downloadUrl)
    })
  },
}

export default request