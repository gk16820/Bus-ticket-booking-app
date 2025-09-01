import axios from 'axios'
import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

const BusSeats = ({ token }) => {
    const [bus, setBus] = useState(null)
    const [seats, setSeats] = useState([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const [selectedSeats, setSelectedSeats] = useState([])

    const { busId } = useParams()
    const navigate = useNavigate()

    useEffect(() => {
        const fetchBusDetails = async () => {
            try {
                const response = await axios(`http://localhost:8000/api/buses/${busId}`)
                setBus(response.data)
                setSeats(response.data.seats || [])
            } catch (error) {
                console.log('Error in fetching details', error)
                setError('Failed to load bus details. Please try again later.')
            } finally {
                setIsLoading(false)
            }
        }
        fetchBusDetails()
    }, [busId])

    const handleSeatSelect = (seatId) => {
        if (selectedSeats.includes(seatId)) {
            // Remove seat from selection
            setSelectedSeats(selectedSeats.filter(id => id !== seatId))
        } else {
            // Add seat to selection
            setSelectedSeats([...selectedSeats, seatId])
        }
    }

    const handleConfirmBooking = () => {
        if (!token) {
            alert('Please login to book seats');
            navigate('/login');
            return;
        }

        if (selectedSeats.length === 0) {
            alert('Please select at least one seat to book');
            return;
        }

        // Get selected seat details
        const selectedSeatDetails = seats.filter(seat => selectedSeats.includes(seat.id));
        
        // Create pending booking object
        const pendingBooking = {
            id: Date.now(), // Temporary ID
            bus: bus,
            seats: selectedSeatDetails,
            selectedSeatIds: selectedSeats,
            timestamp: new Date().toISOString(),
            status: 'pending'
        };

        // Get existing pending bookings from localStorage
        const existingPendingBookings = JSON.parse(localStorage.getItem('pendingBookings') || '[]');
        
        // Add new pending booking
        existingPendingBookings.push(pendingBooking);
        
        // Store in localStorage
        localStorage.setItem('pendingBookings', JSON.stringify(existingPendingBookings));
        
        alert(`${selectedSeats.length} seat(s) Selected! Redirecting to bookings page to complete payment.`);
        
        // Navigate to my-bookings page
        navigate('/my-bookings');
    };
      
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
            {bus && (
                <div className="card mb-4">
                    <div className="card-body">
                        <h1 className="card-title h3 mb-4">{bus.bus_name}</h1>
                        
                        <div className="row">
                            <div className="col-md-6">
                                <h3 className="h5 mb-3">Journey Details</h3>
                                <div className="mb-2">
                                    <div className="d-flex align-items-center text-muted mb-2">
                                        <svg className="me-2" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                        </svg>
                                        <span><strong>Route:</strong> {bus.origin} → {bus.destination}</span>
                                    </div>
                                    <div className="d-flex align-items-center text-muted mb-2">
                                        <svg className="me-2" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                        </svg>
                                        <span><strong>Departure:</strong> {bus.start_time}</span>
                                    </div>
                                    <div className="d-flex align-items-center text-muted mb-2">
                                        <svg className="me-2" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                        </svg>
                                        <span><strong>Arrival:</strong> {bus.reach_time}</span>
                                    </div>
                                    <div className="d-flex align-items-center text-muted">
                                        <svg className="me-2" width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7v4a4 4 0 008 0V7m-8-3v4a4 4 0 008 0V4M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                                        </svg>
                                        <span><strong>Bus Number:</strong> {bus.number}</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="col-md-6">
                                <h3 className="h5 mb-3">Seat Legend</h3>
                                <div className="d-flex flex-wrap gap-3">
                                    <div className="d-flex align-items-center">
                                        <div className="bg-success rounded me-2" style={{width: '24px', height: '24px'}}></div>
                                        <span className="small text-muted">Available</span>
                                    </div>
                                    <div className="d-flex align-items-center">
                                        <div className="bg-danger rounded me-2" style={{width: '24px', height: '24px'}}></div>
                                        <span className="small text-muted">Booked</span>
                                    </div>
                                    <div className="d-flex align-items-center">
                                        <div className="bg-warning rounded me-2" style={{width: '24px', height: '24px'}}></div>
                                        <span className="small text-muted">Blocked</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="card">
                <div className="card-body">
                    <h2 className="card-title h4 mb-4">Select Your Seat</h2>
                    
                    <div className="row g-3">
                        {seats.map((seat) => (
                            <div key={seat.id} className="col-6 col-sm-4 col-md-3 col-lg-2">
                                <button
                                    onClick={() => !seat.is_booked && handleSeatSelect(seat.id)}
                                    disabled={seat.is_booked}
                                    className={`btn w-100 p-3 position-relative ${
                                        seat.is_booked 
                                            ? 'btn-outline-danger' 
                                            : selectedSeats.includes(seat.id)
                                                ? 'btn-warning'
                                                : 'btn-outline-success'
                                    }`}
                                >
                                    <div className="fw-bold">
                                        {seat.seat_number}
                                    </div>
                                    {seat.is_booked && (
                                        <small className="text-danger">Booked</small>
                                    )}
                                    {selectedSeats.includes(seat.id) && !seat.is_booked && (
                                        <small className="text-warning">Selected</small>
                                    )}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <div className="d-flex justify-content-between align-items-center mt-3">
                <button
                    onClick={() => navigate('/my-bookings')}
                    className="btn btn-info"
                >
                    View Booking Details
                </button>
                <button
                    onClick={handleConfirmBooking}
                    disabled={selectedSeats.length === 0}
                    className="btn btn-primary"
                >
                    Confirm ({selectedSeats.length} seat{selectedSeats.length !== 1 ? 's' : ''})
                </button>
            </div>
        </div>
    )
}

export default BusSeats
