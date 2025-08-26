import React, { useState } from 'react'
import Login from './Login'
import Signup from './Signup'

const AuthWrapper = () => {
  const [isLogin, setIsLogin] = useState(true)

  return (
    <div className="auth-wrapper">
      {isLogin ? (
        <Login onSwitchToSignup={() => setIsLogin(false)} />
      ) : (
        <Signup onSwitchToLogin={() => setIsLogin(true)} />
      )}
    </div>
  )
}

export default AuthWrapper