import React, { Component } from "react";
import { Consumer } from "../../Context";
import Spinner from "../layout/Spinner";
import Track from "./Track";
class Tracks extends Component {
  render() {
    return (
      <Consumer>
        {value => {
          const { track_list, heading, error } = value;

          if (error) {
            return <p className="text-center">{error}</p>;
          } else if (track_list === undefined) {
            return <Spinner />;
          } else if (track_list.length === 0) {
            return <p className="text-center">No songs found.</p>;
          } else {
            return (
              <React.Fragment>
                <h3 className="text-center mb-4">{heading}</h3>
                <div className="row">
                  {track_list.map(item => (
                    <Track key={item.track.track_id} track={item.track} />
                  ))}
                </div>
              </React.Fragment>
            );
          }
        }}
      </Consumer>
    );
  }
}

export default Tracks;
