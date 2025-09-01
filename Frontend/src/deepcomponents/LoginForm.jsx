import React, { useState } from 'react'
import axios from 'axios'
import { useNavigate, useLocation } from 'react-router-dom'

const LoginForm = ({ onLogin }) => {
    const [form, setForm] = useState({
        username: '', password: ''
    })
    const [message, setMessage] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const navigate = useNavigate()
    const location = useLocation();
    const from = location.state?.from?.pathname || '/';

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsLoading(true)
        try {
            const response = await axios.post('http://localhost:8000/api/login/', form)
            setMessage('Login Success')
            if (onLogin) {
                onLogin(response.data.token, response.data.user_id)
            }
            navigate("/")
        } catch (error) {
            setMessage("Login Failed: " + (error.response?.data?.message || 'Invalid credentials'))
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="d-flex align-items-center justify-content-center vh-100 bg-light">
            <div className="card shadow-lg" style={{maxWidth: '400px', width: '100%'}}>
                <div className="card-body p-4">
                    <div className="text-center mb-4">
                        <h2 className="h3 mb-0">Sign in to your account</h2>
                    </div>
                    <form onSubmit={handleSubmit}>
                        <div className="mb-3">
                            <label htmlFor="username" className="form-label">
                                Username
                            </label>
                            <input
                                id="username"
                                name="username"
                                type="text"
                                required
                                className="form-control"
                                value={form.username}
                                onChange={handleChange}
                            />
                        </div>
                        <div className="mb-3">
                            <label htmlFor="password" className="form-label">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                required
                                className="form-control"
                                value={form.password}
                                onChange={handleChange}
                            />
                        </div>

                        {message && (
                            <div className={`alert ${message.includes('Success') ? 'alert-success' : 'alert-danger'}`}>
                                {message}
                            </div>
                        )}

                        <div className="d-grid">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="btn btn-primary"
                            >
                                {isLoading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        Signing in...
                                    </>
                                ) : 'Sign in'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default LoginForm
