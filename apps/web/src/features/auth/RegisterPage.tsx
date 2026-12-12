import { useState } from 'react';

import { Link, useNavigate } from 'react-router-dom';

import { useAuthStore } from '../../stores/authStore';

import { useForm } from 'react-hook-form';



interface RegisterForm {

  name: string;

  email: string;

  password: string;

  confirmPassword: string;

}



export function RegisterPage() {

  const navigate = useNavigate();

  const { register: registerUser, error, clearError, isLoading } = useAuthStore();

  const [localError, setLocalError] = useState<string | null>(null);



  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterForm>();

  const password = watch('password');



  const onSubmit = async (data: RegisterForm) => {

    setLocalError(null);

    clearError();

    try {

      await registerUser(data.email, data.password, data.name);

      navigate('/dashboard');

    } catch (err) {

      setLocalError(err instanceof Error ? err.message : 'Registration failed');

    }

  };



  return (

    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">

      <div className="max-w-md w-full space-y-8">

        <div>

          <Link href="/" className="text-center">

            <h1 className="text-3xl font-bold text-gray-900">AlgoVerse</h1>

          </Link>

          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">Create your account</h2>

          <p className="mt-2 text-center text-sm text-gray-600">

            Already have an account? <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">Sign in</Link>

          </p>

        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>

          {(error || localError) && (

            <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm" role="alert">

              {error || localError}

            </div>

          )}



          <div className="rounded-md shadow-sm -space-y-px">

            <div>

              <label htmlFor="name" className="sr-only">Full name</label>

              <input

                id="name"

                name="name"

                type="text"

                autoComplete="name"

                required

                {...register('name', { required: 'Name is required', minLength: { value: 2, message: 'Name too short' } })}

                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"

                placeholder="Full name"

                disabled={isLoading}

              />

              {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name.message}</p>}

            </div>

            <div>

              <label htmlFor="email" className="sr-only">Email address</label>

              <input

                id="email"

                name="email"

                type="email"

                autoComplete="email"

                required

                {...register('email', {

                  required: 'Email is required',

                  pattern: {

                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,

                    message: 'Invalid email address',

                  },

                })}

                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"

                placeholder="Email address"

                disabled={isLoading}

              />

              {errors.email && <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>}

            </div>

            <div>

              <label htmlFor="password" className="sr-only">Password</label>

              <input

                id="password"

                name="password"

                type="password"

                autoComplete="new-password"

                required

                {...register('password', {

                  required: 'Password is required',

                  minLength: { value: 8, message: 'Password must be at least 8 characters' },

                })}

                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"

                placeholder="Password (min 8 characters)"

                disabled={isLoading}

              />

              {errors.password && <p className="text-red-600 text-sm mt-1">{errors.password.message}</p>}

            </div>

            <div>

              <label htmlFor="confirmPassword" className="sr-only">Confirm password</label>

              <input

                id="confirmPassword"

                name="confirmPassword"

                type="password"

                autoComplete="new-password"

                required

                {...register('confirmPassword', {

                  required: 'Please confirm your password',

                  validate: value => value === password || 'Passwords do not match',

                })}

                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"

                placeholder="Confirm password"

                disabled={isLoading}

              />

              {errors.confirmPassword && <p className="text-red-600 text-sm mt-1">{errors.confirmPassword.message}</p>}

            </div>

          </div>



          <div>

            <button

              type="submit"

              disabled={isLoading}

              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"

            >

              {isLoading ? (

                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">

                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />

                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />

                </svg>

              ) : (

                'Create account'

              )}

            </button>

          </div>

        </form>



        <div className="text-center">

          <button

            onClick={() => window.location.href = '/auth/oauth/google'}

            className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"

          >

            <svg className="-ml-1 mr-2 h-5 w-5" viewBox="0 0 24 24">

              <path

                fill="#4285F4"

                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"

              />

              <path

                fill="#34A853"

                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"

              />

              <path

                fill="#FBBC05"

                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"

              />

              <path

                fill="#EA4335"

                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"

              />

            </svg>

            Continue with Google

          </button>

        </div>

      </div>

    </div>

  );

}