
using Microsoft.AspNetCore.Mvc;
using TravelRedis.Models;
using TravelRedis.Services;

namespace TravelRedis.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PollsController : ControllerBase
    {
        private readonly PollService pollService = new PollService();

        [HttpPost("create")]
        public IActionResult CreatePoll(Poll poll)
        {
            pollService.CreatePoll(poll);

            return Ok(new
            {
                message = "Anketa je uspešno kreirana.",
                pollId = poll.Id
            });
        }

        [HttpPost("{pollId}/vote")]
        public IActionResult Vote(
            string pollId,
            string userId,
            string option)
        {
            try
            {
                pollService.Vote(pollId, userId, option);
                return Ok("Glas je uspešno zabeležen.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpGet("{pollId}/results")]
        public IActionResult GetResults(string pollId)
        {
            try
            {
                var results = pollService.GetPollResults(pollId);
                return Ok(results);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }


        [HttpGet("{pollId}")]
        public IActionResult GetPoll(string pollId)
        {
            var poll = pollService.GetPoll(pollId);

            if (poll == null)
                return NotFound("Anketa ne postoji.");

            return Ok(poll);
        }

        
        [HttpPost("{pollId}/close")]
        public IActionResult ClosePoll(string pollId)
        {
            try
            {
                pollService.ClosePoll(pollId);
                return Ok("Anketa je uspešno zatvorena.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }


        [HttpGet("all")]
        public IActionResult GetAllPolls()
        {
            var polls = pollService.GetAllPolls();
            return Ok(polls);
        }

        [HttpDelete("{pollId}/delete")]
        public IActionResult DeletePoll(string pollId)
        {
            try
            {
                pollService.DeletePoll(pollId);
                return Ok("Anketa je uspešno obrisana.");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

    }
}
