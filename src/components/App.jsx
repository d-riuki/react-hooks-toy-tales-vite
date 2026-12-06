import React, { useState, useEffect } from "react";
import Header from "./Header";
import ToyForm from "./ToyForm";
import ToyContainer from "./ToyContainer";

function App() {
  const [showForm, setShowForm] = useState(false);
  const [toys, setToys] = useState([]);

  // Fetch all toys on page load
  useEffect(() => {
    fetch("http://localhost:3001/toys")
      .then((response) => response.json())
      .then((data) => setToys(data))
      .catch((error) => console.error(error));
  }, []);

  function handleClick() {
    setShowForm((showForm) => !showForm);
  }

  // Add a new toy to the collection
  function handleAddToy(newToy) {
    setToys((currentToys) => [...currentToys, newToy]);
  }

  // Delete a toy from the backend and state
  function handleDeleteToy(id) {
    fetch(`http://localhost:3001/toys/${id}`, {
      method: "DELETE",
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to delete toy");
        }

        setToys((currentToys) =>
          currentToys.filter((toy) => toy.id !== id)
        );
      })
      .catch((error) => console.error(error));
  }

  // Increase the likes of a selected toy
  function handleLikeToy(toy) {
    const updatedLikes = toy.likes + 1;

    // Update the UI immediately while preserving toy order
    setToys((currentToys) =>
      currentToys.map((currentToy) =>
        currentToy.id === toy.id
          ? { ...currentToy, likes: updatedLikes }
          : currentToy
      )
    );

    // Save the updated likes to the backend
    fetch(`http://localhost:3001/toys/${toy.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        likes: updatedLikes,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Unable to update likes");
        }

        return response.json();
      })
      .catch((error) => {
        console.error(error);

        // Restore the previous likes if the request fails
        setToys((currentToys) =>
          currentToys.map((currentToy) =>
            currentToy.id === toy.id &&
            currentToy.likes === updatedLikes
              ? { ...currentToy, likes: toy.likes }
              : currentToy
          )
        );
      });
  }

  return (
    <>
      <Header />

      {showForm ? (
        <ToyForm onAddToy={handleAddToy} />
      ) : null}

      <div className="buttonContainer">
        <button onClick={handleClick}>
          Add a Toy
        </button>
      </div>

      <ToyContainer
        toys={toys}
        onDeleteToy={handleDeleteToy}
        onLikeToy={handleLikeToy}
      />
    </>
  );
}

export default App;