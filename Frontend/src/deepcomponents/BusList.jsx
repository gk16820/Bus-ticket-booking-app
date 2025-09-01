import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'

const BusList = ({token}) => {
    const [buses, setBuses] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterOrigin, setFilterOrigin] = useState('')
    const [filterDestination, setFilterDestination] = useState('')

    const navigate = useNavigate()

    useEffect(() => {
        const fetchBuses = async () => {
            try {
                const response = await axios.get("http://localhost:8000/api/buses/")
                setBuses(response.data)
            } catch (error) {
                console.log('error in fetching buses', error)
                setError('Failed to load buses. Please try again later.')
            } finally {
                setIsLoading(false)
            }
        }
        fetchBuses()
    }, [])

    const handleViewSeats = (id) => {
        navigate(`/bus/${id}`)
    }

    const filteredBuses = buses.filter(bus => {
        const matchesSearch = bus.bus_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                             bus.number.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesOrigin = filterOrigin ? bus.origin.toLowerCase() === filterOrigin.toLowerCase() : true
        const matchesDestination = filterDestination ? bus.destination.toLowerCase() === filterDestination.toLowerCase() : true
        return matchesSearch && matchesOrigin && matchesDestination
    })

    const uniqueOrigins = [...new Set(buses.map(bus => bus.origin))]
    const uniqueDestinations = [...new Set(buses.map(bus => bus.destination))]

    if (isLoading) {
        return (
            <div className="d-flex justify-content-center align-items-center" style={{minHeight: '100vh'}}>
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        )
    }

    if (error) {
        return (
            <div className="container mt-4">
                <div className="alert alert-danger" role="alert">
                    <strong>Error! </strong>
                    {error}
                </div>
            </div>
        )
    }

    return (
        <div className="container py-4">
            {/* <div className="">
                <img src="/assets/Green Bus.png" alt="" />
            </div> */}
            <h1 className="display-4 text-center mb-4">Available Buses</h1>
            
            {/* Filters */}
            <div className="card mb-4">
                <div className="card-body">
                    <div className="row g-3">
                        <div className="col-md-3">
                            <label className="form-label">Search</label>
                            <input
                                type="text"
                                placeholder="Search buses..."
                                className="form-control"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">From</label>
                            <select
                                className="form-select"
                                value={filterOrigin}
                                onChange={(e) => setFilterOrigin(e.target.value)}
                            >
                                <option value="">All Origins</option>
                                {uniqueOrigins.map(origin => (
                                    <option key={origin} value={origin}>{origin}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-3">
                            <label className="form-label">To</label>
                            <select
                                className="form-select"
                                value={filterDestination}
                                onChange={(e) => setFilterDestination(e.target.value)}
                            >
                                <option value="">All Destinations</option>
                                {uniqueDestinations.map(destination => (
                                    <option key={destination} value={destination}>{destination}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-3 d-flex align-items-end">
                            <button
                                onClick={() => {
                                    setSearchTerm('')
                                    setFilterOrigin('')
                                    setFilterDestination('')
                                }}
                                className="btn btn-secondary w-100"
                            >
                                Clear Filters
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {filteredBuses.length === 0 ? (
                <div className="text-center py-5">
                    <h3 className="h5">No buses found</h3>
                    <p className="text-muted">Try adjusting your search or filter to find what you're looking for.</p>
                </div>
            ) : (
                <div className="row g-4">
                    {filteredBuses.map((bus) => (
                        <div key={bus.id} className="col-lg-4 col-md-6">
                            <div className="card h-100 shadow-sm">
                                <div className="card-body">
                                    <div className="d-flex justify-content-between align-items-start mb-3">
                                        <div>
                                            <h5 className="card-title">{bus.bus_name}</h5>
                                            <p className="text-muted mb-0">Bus No: {bus.number}</p>
                                        </div>
                                        <span className="badge bg-success">
                                            Available
                                        </span>
                                    </div>

                                    <div className="mb-3">
                                        <div className="d-flex align-items-center text-muted mb-2">
                                            <svg className="me-2" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                            </svg>
                                            <span>{bus.origin} → {bus.destination}</span>
                                        </div>

                                        <div className="d-flex align-items-center text-muted mb-2">
                                            <svg className="me-2" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                            </svg>
                                            <span>Depart: {bus.start_time}</span>
                                        </div>

                                        <div className="d-flex align-items-center text-muted">
                                            <svg className="me-2" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                            </svg>
                                            <span>Arrive: {bus.reach_time}</span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={() => handleViewSeats(bus.id)}
                                        className="btn btn-primary w-100"
                                    >
                                        View Seats 
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default BusList