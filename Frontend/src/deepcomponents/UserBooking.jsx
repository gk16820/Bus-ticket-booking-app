import React, { useEffect, useState } from 'react';
import axios from 'axios';

const UserBookings = ({ token, userId }) => {
  const [confirmedBookings, setConfirmedBookings] = useState([]);
  const [pendingBookings, setPendingBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [paymentLoading, setPaymentLoading] = useState({});

  useEffect(() => {
    // Load pending bookings from localStorage
    const loadPendingBookings = () => {
      const pending = JSON.parse(localStorage.getItem('pendingBookings') || '[]');
      setPendingBookings(pending);
    };

    // Load confirmed bookings from backend
    const loadConfirmedBookings = async () => {
      if (!token || !userId) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`http://localhost:8000/api/user/${userId}/bookings/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('Failed to fetch bookings');
        }

        const data = await response.json();
        setConfirmedBookings(data);
      } catch (err) {
        console.error(err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadPendingBookings();
    loadConfirmedBookings();
  }, [token, userId]);

  const handleMakePayment = async (pendingBooking) => {
    if (!token) {
      alert('Please login to make payment');
      return;
    }

    setPaymentLoading(prev => ({ ...prev, [pendingBooking.id]: true }));

    try {
      // Book all selected seats
      const bookingPromises = pendingBooking.selectedSeatIds.map(seatId =>
        axios.post(
          'http://localhost:8000/api/booking/',
          { seat: seatId },
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        )
      );

      await Promise.all(bookingPromises);
      
      alert(`Payment successful! ${pendingBooking.seats.length} seat(s) booked.`);
      
      // Remove from pending bookings
      const updatedPendingBookings = pendingBookings.filter(booking => booking.id !== pendingBooking.id);
      setPendingBookings(updatedPendingBookings);
      localStorage.setItem('pendingBookings', JSON.stringify(updatedPendingBookings));
      
      // Refresh confirmed bookings
      if (userId) {
        const response = await fetch(`http://localhost:8000/api/user/${userId}/bookings/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setConfirmedBookings(data);
        }
      }
      
    } catch (error) {
      console.error('Payment failed:', error);
      alert(error.response?.data?.error || 'Payment failed. Please try again.');
    } finally {
      setPaymentLoading(prev => ({ ...prev, [pendingBooking.id]: false }));
    }
  };

  const handleRemovePendingBooking = (bookingId) => {
    const updatedPendingBookings = pendingBookings.filter(booking => booking.id !== bookingId);
    setPendingBookings(updatedPendingBookings);
    localStorage.setItem('pendingBookings', JSON.stringify(updatedPendingBookings));
  };

  if (loading) return (
    <div className="d-flex justify-content-center align-items-center" style={{minHeight: '50vh'}}>
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading bookings...</span>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="alert alert-danger" role="alert">
      <strong>Error:</strong> {error}
    </div>
  );

  return (
    <div className="container mt-4">
      <h2 className="h4 mb-4">Your Bookings</h2>

      {/* Pending Bookings Section */}
      {pendingBookings.length > 0 && (
        <div className="mb-5">
          <h3 className="h5 mb-3 text-warning">Pending Payment ({pendingBookings.length})</h3>
          <div className="row g-4">
            {pendingBookings.map((booking) => (
              <div key={booking.id} className="col-md-6 col-lg-4">
                <div className="card h-100 border-warning">
                  <div className="card-body">
                    <h5 className="card-title">
                      {booking.bus.bus_name} ({booking.bus.number})
                    </h5>
                    <div className="card-text">
                      <p className="mb-1"><strong>Route:</strong> {booking.bus.origin} → {booking.bus.destination}</p>
                      <p className="mb-1"><strong>Departure:</strong> {booking.bus.start_time}</p>
                      <p className="mb-1"><strong>Arrival:</strong> {booking.bus.reach_time}</p>
                      <p className="mb-1"><strong>Seats:</strong> {booking.seats.map(seat => seat.seat_number).join(', ')}</p>
                      <p className="mb-1"><strong>Total Price:</strong> ₹{(booking.bus.price * booking.seats.length).toFixed(2)}</p>
                      <p className="mb-3"><strong>Added:</strong> {new Date(booking.timestamp).toLocaleString()}</p>
                    </div>

                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-success flex-fill"
                        onClick={() => handleMakePayment(booking)}
                        disabled={paymentLoading[booking.id]}
                      >
                        {paymentLoading[booking.id] ? (
                          <span>
                            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                            Processing...
                          </span>
                        ) : (
                          'Make Payment'
                        )}
                      </button>
                      <button
                        className="btn btn-outline-danger"
                        onClick={() => handleRemovePendingBooking(booking.id)}
                        disabled={paymentLoading[booking.id]}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Confirmed Bookings Section */}
      <div>
        <h3 className="h5 mb-3 text-success">Confirmed Bookings ({confirmedBookings.length})</h3>
        {confirmedBookings.length === 0 ? (
          <div className="alert alert-info">
            <p className="mb-0">No confirmed bookings found.</p>
          </div>
        ) : (
          <div className="row g-4">
            {confirmedBookings.map((booking) => (
              <div key={booking.id} className="col-md-6 col-lg-4">
                <div className="card h-100 border-success">
                  <div className="card-body">
                    <h5 className="card-title">
                      {booking.bus
                        ? `${booking.bus.bus_name} (${booking.bus.number})`
                        : 'N/A'}
                    </h5>
                    <div className="card-text">
                      <p className="mb-1"><strong>Origin:</strong> {booking.origin || 'N/A'}</p>
                      <p className="mb-1"><strong>Destination:</strong> {booking.destination || 'N/A'}</p>
                      <p className="mb-1"><strong>Price:</strong> ₹{booking.price || 'N/A'}</p>
                      <p className="mb-1"><strong>Seat Number:</strong> {booking.seat ? booking.seat.seat_number : 'N/A'}</p>
                      <p className="mb-3"><strong>Booked At:</strong> {new Date(booking.booking_time).toLocaleString()}</p>
                    </div>

                    <div className="badge bg-success w-100 py-2">
                      ✓ Payment Completed
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {pendingBookings.length === 0 && confirmedBookings.length === 0 && (
        <div className="alert alert-info">
          <p className="mb-0">No bookings found. Start by selecting seats on the bus list page.</p>
        </div>
      )}
    </div>
  );
};

export default UserBookings;
