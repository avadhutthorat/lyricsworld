import React, { Component } from "react";
import { Consumer } from "../../Context";
import { searchTracks } from "../../api";

class Search extends Component {
  state = {
    trackTitle: ""
  };

  onChange = event => {
    this.setState({ [event.target.name]: event.target.value });
  };

  findTrack = (dispatch, e) => {
    e.preventDefault();

    const title = this.state.trackTitle.trim();
    if (!title) return;

    searchTracks(title)
      .then(track_list => {
        dispatch({
          type: "SEARCH_TRACKS",
          payload: track_list
        });
        this.setState({ trackTitle: "" });
      })
      .catch(err => {
        console.log(err);
        dispatch({ type: "LOAD_FAILED" });
      });
  };

  render() {
    return (
      <Consumer>
        {value => {
          const { dispatch } = value;
          return (
            <div className="card-card-body mb-4 p-4">
              <h1 className="display-4 text-center">
                <i className="fa fa-music"> Search For A Song</i>
              </h1>
              <p className="lead text-center">Get the lyrics for any song</p>
              <form onSubmit={this.findTrack.bind(this, dispatch)}>
                <div className="form-group">
                  <input
                    type="text"
                    className="form-control form-control-lg"
                    placeholder="Song title..."
                    name="trackTitle"
                    value={this.state.trackTitle}
                    onChange={this.onChange}
                  />
                </div>
                <button
                  className="btn btn-success btn-lg btn-block mb-5"
                  type="submit"
                >
                  <b>Get Lyrics</b>
                </button>
              </form>
            </div>
          );
        }}
      </Consumer>
    );
  }
}

export default Search;
