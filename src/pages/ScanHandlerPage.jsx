import React from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { scanDestination } from '../utils/access.js';

export default function ScanHandlerPage() {
  const { areaId } = useParams();
  const { session, profile, loading } = useAuth();
  if (loading) return <p role="status">Loading your account…</p>;
  return <Navigate to={scanDestination(session, profile, areaId)} replace />;
}
