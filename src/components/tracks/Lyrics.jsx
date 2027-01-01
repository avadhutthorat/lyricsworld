import React, { Component } from "react";
import { Link } from "react-router-dom";
import Spinner from "../layout/Spinner";
import { getLyrics, getTrack } from "../../api";

class Lyrics extends Component {
  state = {
    track: {},
    lyrics: {},
    error: false
  };
  componentDidMount() {
    const { id } = this.props.match.params;
    Promise.all([getLyrics(id), getTrack(id)])
      .then(([lyrics, track]) => this.setState({ lyrics, track }))
      .catch(err => {
        console.log(err);
        this.setState({ error: true });
      });
  }

  render() {
    const { track, lyrics, error } = this.state;
    if (error) {
      return (
        <p className="text-center">
          These lyrics could not be loaded. <Link to="/">Back to songs</Link>
        </p>
      );
    }
    if (
      track === undefined ||
      lyrics === undefined ||
      Object.keys(track).length === 0 ||
      Object.keys(lyrics).length === 0
    ) {
      return <Spinner />;
    } else {
      return (
        <React.Fragment>
          <Link to="/" className="btn btn-dark mb-4">
            <i className="fa fa-arrow-left" /> Back
          </Link>
          <div className="card">
            <h5 className="card-header">
              {track.track_name} by{" "}
              <span className="text-secondary">{track.artist_name}</span>
            </h5>
            <div className="card-body">
              <p className="card-text col-md-6 mx-auto">{lyrics.lyrics_body}</p>
            </div>
          </div>
          <ul className="list-group mt-3">
            <li className="list-group-item border-0">
              <strong>Album Id </strong> : {track.album_id}
            </li>
            <li className="list-group-item border-0">
              <strong>Song Genre </strong> :{" "}
              {track.primary_genres.music_genre_list.length > 0
                ? track.primary_genres.music_genre_list[0].music_genre
                    .music_genre_name
                : "NA"}
            </li>

            <li className="list-group-item border-0">
              <strong> Explicit Words </strong> :{" "}
              {track.explicit ? "Yes" : "No"}
            </li>
            <li className="list-group-item border-0">
              <strong>Song Rating </strong> : {track.track_rating}
            </li>
          </ul>
        </React.Fragment>
      );
    }
  }
}

export default Lyrics;
