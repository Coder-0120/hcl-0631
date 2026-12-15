
import { useState } from "react";
import { registerUser } from "../services/userService";

function Registration() {

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");

    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });

    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            const response = await registerUser(formData);

            setMessage(
                "Registration successful! User ID: " + response.data.id
            );

            setFormData({
                name: "",
                email: "",
                password: ""
            });

        } catch (error) {

            setMessage(
                error.response?.data?.message || "Registration failed!"
            );

        }

    };

    return (

        <div className="container mt-5">

            <h2>User Registration</h2>

            <form onSubmit={handleSubmit}>

                <div className="mb-3">
                    <label>Name</label>

                    <input
                        type="text"
                        name="name"
                        className="form-control"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="mb-3">
                    <label>Email</label>

                    <input
                        type="email"
                        name="email"
                        className="form-control"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="mb-3">
                    <label>Password</label>

                    <input
                        type="password"
                        name="password"
                        className="form-control"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />
                </div>

                <button type="submit" className="btn btn-primary">
                    Register
                </button>

            </form>

            {message && (
                <div className="alert alert-info mt-3">
                    {message}
                </div>
            )}

        </div>

    );
}

export default Registration;
