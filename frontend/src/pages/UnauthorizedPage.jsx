import { useNavigate } from 'react-router-dom';
import Button from '../components/common/Button';

export default function UnauthorizedPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="text-center">
                <h1 className="text-6xl font-bold text-gray-900 mb-4">403</h1>
                <p className="text-xl text-gray-600 mb-8">Unauthorized Access</p>
                <Button onClick={() => navigate(-1)}>Go Back</Button>
            </div>
        </div>
    );
}