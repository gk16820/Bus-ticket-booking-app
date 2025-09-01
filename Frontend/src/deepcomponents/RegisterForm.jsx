import React, { useState } from 'react'
import axios from 'axios'

const RegisterForm = () => {
    const [form, setForm] = useState({
        username: '', email: '', password: ''
    })
    const [message, setMessage] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setIsLoading(true)
        try {
            await axios.post('http://localhost:8000/api/register/', form);
            setMessage('Registration successful! You can now login.')
            setForm({ username: '', email: '', password: '' })
        } catch (error) {
            setMessage("Registration failed: " + (error.response?.data?.username || error.response?.data?.email || error.message))
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: '80vh' }}>
            <div className="card p-4 shadow" style={{ width: '100%', maxWidth: '400px' }}>
                <h3 className="mb-4 text-center">Create a new account</h3>
                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label" htmlFor="username">Username</label>
                        <input
                            id="username"
                            name="username"
                            type="text"
                            required
                            className="form-control"
                            value={form.username}
                            onChange={handleChange}
                            placeholder="Enter username"
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label" htmlFor="email">Email</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            className="form-control"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="Enter email"
                        />
                    </div>
                    <div className="mb-3">
                        <label className="form-label" htmlFor="password">Password</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            required
                            className="form-control"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Enter password"
                        />
                    </div>
                    {message && (
                        <div className={`alert mt-3 ${message.includes('successful') ? 'alert-success' : 'alert-danger'}`}>
                            {message}
                        </div>
                    )}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="btn btn-primary w-100"
                    >
                        {isLoading ? (
                            <>
                                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                Registering...
                            </>
                        ) : 'Register'}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default RegisterForm
